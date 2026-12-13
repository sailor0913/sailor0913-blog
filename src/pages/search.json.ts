import type { APIRoute } from 'astro';
import {
  allPosts, allThoughts, articleUrl, category, displayTitle, displayDate, thoughtId,
} from '../lib/journal';

export const GET: APIRoute = async () => {
  const posts = await allPosts();
  const notes = await allThoughts();
  const articles = posts.map(post => ({
    title: displayTitle(post),
    date: displayDate(post.data.pubDate),
    type: category(post),
    href: articleUrl(post),
    keywords: [post.data.title, ...post.data.tags, ...(post.data.trip?.stops || [])].join(' '),
    text: post.body
      .replace(/^import .+$/gm, '')
      .replace(/<Photos items=\{\[[\s\S]*?\]\} \/>/g, '')
      .replace(/<Image\b[^>]*\/>/g, '')
      .replace(/<[^>]*>|&nbsp;|[\x60#*_]/g, ' ')
      .replace(/\s+/g, ' ').trim(),
  }));
  const thoughts = notes.map(note => ({
    title: note.content,
    type: '微圈',
    date: note.pubDate.slice(0, 10).replaceAll('-', '.'),
    href: '/microcircle#' + thoughtId(note),
    keywords: '',
    text: '',
  }));
  return Response.json([...articles, ...thoughts]);
};
