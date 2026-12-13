import { getCollection } from 'astro:content';
import { postUrl } from '../lib/postUrl';

export async function GET() {
  const posts = await getCollection('blog');
  const data = posts
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
    .map((post) => ({
      url: postUrl(post),
      title: post.data.title,
      excerpt: post.data.excerpt || '',
      preview: post.body.slice(0, 520),
      tags: post.data.tags,
      categories: post.data.categories,
      image_url: post.data.cover_image || post.data.image_url || '',
      date: post.data.date.toISOString(),
      linkedin_url: post.data.linkedin_url || '',
    }));

  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
