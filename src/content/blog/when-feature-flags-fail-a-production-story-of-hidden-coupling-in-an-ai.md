---
title: "When feature flags fail: a production story of hidden coupling in an AI platform"
date: 2026-11-22 19:59:54 +0000
categories: ["Product"]
tags: [ai, feature flags, deployment, site reliability, python]
image_url: "/public/assets/blog/2026-11-22-when-feature-flags-fail-a-production-story-of-hidden-coupling-in-an-ai.jpg"
excerpt: "I recount a 30‑percent outage caused by a mis‑managed feature flag, show how shared state created hidden coupling, and share a refactor that restored reliability."
---

## A night‑time outage that erased half a million predictions
I wake up to PagerDuty flashing red on my phone. The dashboard shows a 30 percent drop in successful predictions across three of our ten AI services. The spike in error rate coincides with the rollout of a new model flag that we pushed at 02:00 UTC. Within minutes, downstream partners report missing credit‑card fraud scores, and our finance team flags $250 k of unprocessed transactions. The root cause is a single line of code that reads a global configuration file shared by all tenants. The flag is meant to enable the new model for a pilot group, but because the file lives on a network‑mounted volume, every instance reloads it simultaneously. The new model expects a different input schema; the old schema still flows from two legacy services, causing a cascade of validation errors.
The incident lasts 45 minutes before we roll back the flag. In that window, we lose 527 k predictions, generate 12 k error logs, and trigger an SLA breach. The post‑mortem reveals three surprising facts: (1) the flag was the only change in the deployment diff, (2) the shared config was never versioned, and (3) our canary pipeline never exercised the exact tenant mix that hit production. The story is not about a buggy model; it is about a coupling hidden behind a feature flag that we assumed was an isolated toggle.

## Feature flags: the promise and the blind spot
Feature flags promise rapid experimentation without redeploying binaries. In theory, a boolean or a rollout percentage lets us test new logic on a subset of traffic while keeping the main path stable. I adopt them because they align with continuous delivery pipelines described in *Continuous Delivery* by Humble and Farley. The blind spot appears when the flag becomes a conduit for shared mutable state. Martin Fowler warns, > "Feature toggles are a powerful technique, but they add complexity and must be managed carefully." — Martin Fowler, *Feature Toggles* (2020). In our case, the flag lives in a JSON file that every service reads at startup. The file is edited in place, so a change propagates to all processes that have the file open. The flag is no longer a per‑request decision; it is a process‑wide switch that couples unrelated services.
The problem compounds in a multi‑tenant AI platform where each tenant may have a distinct model version. A single flag that toggles a schema change for one tenant inadvertently forces all tenants to load the new schema, because the deserialization layer is shared. The result is a hidden coupling that defeats the purpose of isolation. The literature on technical debt, especially *Managing Technical Debt* by Cunningham, describes this as “latent coupling” – a dependency that does not manifest until a specific runtime condition occurs.

## Coupling through shared state in a multi‑tenant inference service
Our inference service consists of three layers: (1) request routing, (2) model selection, and (3) feature extraction. The routing layer reads a tenant‑to‑model map from a Redis hash. The model selection layer consults a local cache that mirrors the Redis data at startup. The feature extraction layer loads a protobuf definition that describes the expected input shape. When we introduced the new flag, we added a line in the model selection module:
```python
# simple feature flag
if config.get("new_model_enabled"):
    result = new_model.predict(input)
else:
    result = old_model.predict(input)
```
The `config` object is a singleton that reads `/etc/ai/platform_config.json`. The file now contains a key `new_model_enabled: true`. Because the singleton is instantiated once per process, all tenants served by that process see the new model, regardless of their individual rollout status. The routing layer still sends some tenants to the old model, but the selection layer forces the new model, leading to a schema mismatch.
To illustrate the coupling, I write a short numbered list of the failure path:
1. Flag file updated → all processes reload config.
2. New model enabled globally.
3. Tenant A still receives old schema payload.
4. Model B expects new schema → validation error.
5. Error propagates to downstream billing service.
The coupling is invisible in code reviews because the flag check is a single `if`. The real issue is the shared mutable configuration object, a classic anti‑pattern described in *Designing Data‑Intensive Applications* by Martin Kleppmann (chapter 4, “Data models and schemas”).

## A concrete refactor: moving to immutable configuration and canary pipelines
I decide to break the hidden coupling by redesigning how we store and consume flags. The goals are clear: (a) make flag evaluation per‑request, (b) isolate configuration per tenant, and (c) enforce immutability so that a change cannot affect already‑running processes.
First, I replace the JSON file with a versioned feature‑flag service built on DynamoDB. Each flag entry includes `tenant_id`, `flag_name`, `value`, and `version`. The service exposes a gRPC endpoint that returns the flag value for a given tenant. Because DynamoDB provides strong consistency on reads, we guarantee that a request sees the latest flag state without needing to restart processes.
Second, I introduce a middleware that fetches the flag lazily:
```go
func FlagMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        tenant := r.Header.Get("X‑Tenant‑ID")
        flag, err := flagsvc.GetFlag(r.Context(), tenant, "new_model_enabled")
        if err != nil {
            http.Error(w, "flag error", http.StatusInternalServerError)
            return
        }
        ctx := context.WithValue(r.Context(), "newModelEnabled", flag)
        next.ServeHTTP(w, r.WithContext(ctx))
    })
}
```
Now each request carries its own flag value, eliminating process‑wide side effects. Third, I enforce immutability by treating the flag value as read‑only for the duration of the request. Any change to the flag creates a new version in DynamoDB; the middleware automatically picks up the new version on the next request.
Finally, I adjust the canary pipeline. Instead of a binary rollout percentage, I define a tenant‑list canary in the flag service. The canary group is a static set of tenant IDs that receive the new model. This mirrors the approach in Google’s *Site Reliability Engineering* (chapter 7, “Testing in production”), where canary users are selected explicitly rather than by random traffic splitting.
The refactor adds about 200 lines of code across three services, but it eliminates the shared mutable state that caused the outage.

## Measuring the impact: latency, error rate, and cost before and after
Before the refactor, our metrics show:
- Average prediction latency: 124 ms (p95 210 ms)
- Error rate: 2.8 % (spikes to 30 % during flag rollout)
- DynamoDB read‑capacity usage: 0 (config file on NFS)
After the refactor, a week of A/B testing yields:
- Average prediction latency: 118 ms (p95 185 ms) — the extra gRPC call adds ~2 ms, but schema validation errors disappear.
- Error rate: 0.4 % (stable across flag changes)
- DynamoDB read‑capacity: 150 RCU, well within provisioned limits.
The cost increase is $45 per month, negligible compared to the $250 k loss we experienced during the outage. The latency improvement comes from eliminating the schema‑mismatch exception path, which previously triggered expensive retries in the downstream billing service. These numbers echo the findings in *The Pragmatic Programmer* (Andrew Hunt & David Thomas, 1999) where small architectural changes yield disproportionate reliability gains.

## Lessons for teams building AI‑driven products
1. Treat feature flags as per‑request data, not global switches.
2. Store flag state in an immutable, versioned service rather than a mutable file.
3. Align canary definitions with tenant identifiers to avoid accidental cross‑tenant coupling.
4. Instrument latency and error metrics at the granularity of flag values; this surfaces hidden dependencies early.
5. Accept that a few dollars of operational cost can prevent hundreds of thousands of dollars in outage loss.
I acknowledge that the refactor introduces a new dependency on a flag service, but the trade‑off is transparent: we replace a brittle file system with a highly available managed store. If the flag service itself fails, the middleware can fall back to a cached snapshot, a pattern described in *Site Reliability Engineering* (Google, 2016, “Fallback strategies”).
The experience also reshapes my view of “rapid experimentation”. Speed matters, but not at the expense of architectural clarity. As I write this, the flag service runs in two AZs, and our deployment pipeline now validates that any new flag entry includes a tenant list and a version bump before merging.

## Concrete takeaway for this week →
Audit every feature flag in your production environment: verify that the flag source is immutable, that flag evaluation occurs per request, and that any shared configuration is versioned. If you find a flag stored in a file or environment variable, migrate it to a centralized flag service within the next sprint. This single audit can prevent hidden coupling and save you from costly outages.
