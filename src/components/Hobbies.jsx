import React from 'react';
import { useState } from 'react';

const RECIPES = [
  { name: 'Croissants',
    meta: 'Baking · personal specialty',
    detail: 'Croissants are one of the things I bake best. I love the craft and care behind getting them right.' },
  { name: 'South Asian cooking',
    meta: 'Cooking · a favorite place to experiment',
    detail: 'I am a natural cook, and I love working with the range, flavor, and traditions of South Asian cuisines.' },
];

const PHOTOS = [
  { id:1, src:'assets/photos/branches.jpg',       label:'Bare branches · winter sky', loc:'NJ · 2020', pos:'center 40%' },
  { id:2, src:'assets/photos/park-reflection.jpg', label:'Autumn pond · reflections', loc:'NJ · 2024', pos:'center center' },
  { id:3, src:'assets/photos/liberty.jpg',         label:'Statue of Liberty · harbor', loc:'NY Harbor · 2020', pos:'center 30%' },
  { id:4, src:'assets/photos/beach-pier.jpg',      label:'Beach at dawn',              loc:'NJ Shore · 2020', pos:'center 60%' },
  { id:5, src:'assets/photos/urban-bw.jpg',        label:'City · black and white',     loc:'New Jersey', pos:'center center' },
  { id:6, src:'assets/photos/forest-overlook.jpg', label:'Ridge line · winter',        loc:'NJ Highlands · 2024', pos:'center 60%' },
  { id:7, src:'assets/photos/night-sky.jpg',       label:'Long exposure · night sky',  loc:'NJ · 2018', pos:'center center' },
];

function Hobbies() {
  const [tab, setTab]     = useState('kitchen');
  const [active, setActive] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  return (
    <section id="personal">
      <header className="section-head">
        <span className="eyebrow">BEYOND WORK · THE PERSONAL SIDE</span>
        <h2 className="section-title">I don't live in a terminal.</h2>
        <p className="section-lede">
          I bake croissants, love cooking South Asian food, and have spent time at the national
          level in artistic gymnastics and at the state level in swimming and table tennis.
        </p>
      </header>

      {/* Tab switcher */}
      <div className="hobbies-tabs">
        <button
          className={`hobbies-tab ${tab === 'kitchen' ? 'active' : ''}`}
          aria-pressed={tab === 'kitchen'}
          onClick={() => setTab('kitchen')}>
          Kitchen
        </button>
        <button
          className={`hobbies-tab ${tab === 'sports' ? 'active' : ''}`}
          aria-pressed={tab === 'sports'}
          onClick={() => setTab('sports')}>
          Sports
        </button>
        <button
          className={`hobbies-tab ${tab === 'photography' ? 'active' : ''}`}
          aria-pressed={tab === 'photography'}
          onClick={() => setTab('photography')}>
          Photography
        </button>
      </div>

      {/* ── Culinary ── */}
      {tab === 'kitchen' && (
        <>
          <div className="culinary-hero">
            <div className="culinary-card">
              <div className="eyebrow" style={{color:'rgba(246,246,244,0.6)'}}>BAKING</div>
              <h2 style={{marginTop:14}}>Croissants are my specialty.</h2>
              <p className="lede">
                I bake croissants very well. The process rewards patience, attention, and the
                satisfaction of making something by hand.
              </p>
            </div>
            <div className="culinary-card" style={{background:'linear-gradient(135deg,#1a2418 0%,#14161A 100%)'}}>
              <div className="eyebrow" style={{color:'rgba(246,246,244,0.6)'}}>COOKING</div>
              <h2 style={{marginTop:14, fontSize:36}}>South Asian cuisines, with instinct.</h2>
              <p className="lede">
                I’m a natural cook and love working across South Asian cuisines. This is the
                food I keep coming back to—and making my own.
              </p>
            </div>
          </div>

          <h3 style={{margin:'var(--sp-12) 0 var(--sp-5)', letterSpacing:'-0.02em'}}>What I love making</h3>
          <div className="recipe-grid">
            {RECIPES.map(r => (
              <button key={r.name} type="button" className="recipe-card recipe-card--text" onClick={() => setActive(r)}>
                <div className="recipe-body">
                  <div className="name">{r.name}</div>
                  <div className="meta"><span>{r.meta}</span></div>
                  <div className="muted small" style={{marginTop:6, lineHeight:1.5}}>{r.detail}</div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'sports' && (
        <>
          <div className="culinary-hero">
            <div className="culinary-card">
              <div className="eyebrow" style={{color:'rgba(246,246,244,0.6)'}}>ARTISTIC GYMNASTICS</div>
              <h2 style={{marginTop:14}}>National-level gymnast.</h2>
              <p className="lede">A sport that asks for strength, control, and commitment to the details.</p>
            </div>
            <div className="culinary-card" style={{background:'linear-gradient(135deg,#1a2418 0%,#14161A 100%)'}}>
              <div className="eyebrow" style={{color:'rgba(246,246,244,0.6)'}}>SWIMMING</div>
              <h2 style={{marginTop:14, fontSize:36}}>State-level swimmer.</h2>
              <ul style={{paddingLeft:'1.2em', color:'rgba(246,246,244,0.78)', lineHeight:1.7, fontSize:15}}>
                <li>200m backstroke</li>
                <li>800m freestyle</li>
              </ul>
            </div>
          </div>
          <div className="recipe-grid">
            <article className="recipe-card">
              <div className="name">Table tennis</div>
              <div className="meta"><span>State player</span></div>
              <p className="muted small" style={{margin:'6px 0 0', lineHeight:1.5}}>
                Another sport I competed in at the state level.
              </p>
            </article>
          </div>

        </>
      )}

      {/* ── Photography ── */}
      {tab === 'photography' && (
        <>
          <p className="section-lede" style={{marginBottom:'var(--sp-8)'}}>
            A small ongoing archive — coastlines, cities at slow shutter, and the in-between hours.
            Click any image to expand.
          </p>
          <div className="photo-mason">
            {PHOTOS.map(p => (
              <div key={p.id} className={`photo ${
                p.id === 1 ? 's12-r3' :
                p.id === 2 ? 's8-r4'  :
                p.id === 3 ? 's4-r4'  :
                p.id === 7 ? 's8-r3'  : 's4-r3'
              }`} onClick={() => setLightbox(p)} style={{cursor:'pointer'}}>
                <img src={p.src} alt={p.label}
                     style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:p.pos,display:'block'}} />
                <div className="caption">
                  <span>{p.label}</span>
                  <span>{p.loc}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="muted small mono" style={{marginTop:'var(--sp-8)'}}>
            Shot on iPhone and Samsung Galaxy. Edited warm, slightly desaturated, faint grain.
          </p>

          {lightbox && (
            <div className="recipe-modal-overlay" onClick={() => setLightbox(null)}>
              <div className="photo-lightbox" onClick={e => e.stopPropagation()}>
                <button className="recipe-modal-close" onClick={() => setLightbox(null)}>✕</button>
                <img src={lightbox.src} alt={lightbox.label} className="photo-lightbox-img" />
                <div style={{padding:'var(--sp-4) var(--sp-5)'}}>
                  <span className="eyebrow">{lightbox.loc}</span>
                  <p style={{margin:'4px 0 0', fontWeight:600}}>{lightbox.label}</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {active && (
        <div className="recipe-modal-overlay" onClick={() => setActive(null)}>
          <div className="recipe-modal" role="dialog" aria-modal="true" aria-labelledby="personal-detail-title" onClick={e => e.stopPropagation()}>
            <button className="recipe-modal-close" aria-label="Close details" onClick={() => setActive(null)}>✕</button>
            <div className="recipe-modal-body">
              <div className="eyebrow">{active.meta}</div>
              <h3 id="personal-detail-title" style={{margin:'var(--sp-2) 0 var(--sp-3)'}}>{active.name}</h3>
              <p className="muted">{active.detail}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export { Hobbies };
