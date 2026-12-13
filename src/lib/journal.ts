import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Entry = CollectionEntry<'blog'>;
export type Trip = NonNullable<Entry['data']['trip']>;
export type Thought = CollectionEntry<'microcircle'>['data'][number];

export function articleId(post: Entry) {
  // Keep the existing case-sensitive, filename-based URLs and Giscus threads.
  return post.id.replace(/\.mdx?$/, '');
}

export const articleUrl = (post: Entry) => '/blog/' + articleId(post);
export const tagUrl = (tag: string) => '/tags/' + encodeURIComponent(tag);
export const dateString = (date: Date) => date.toISOString().slice(0, 10);
export const displayDate = (date: Date) => dateString(date).replaceAll('-', '.');
export const thoughtId = (note: Thought) => 'note-' + note.pubDate.replace(/\D/g, '');
export const thoughtTime = (note: Thought) => note.pubDate.replace(' ', 'T') + '+08:00';
export const siteName = 'Sailor · 沿途手记';

export function displayTitle(post: Entry) {
  const { title, trip } = post.data;
  if (trip) return trip.name + '游记';
  return title
    .replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, '$1 $2')
    .replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, '$1 $2')
    .replace(/---/g, ' · ');
}

export function category(post: Entry) {
  if (post.data.trip) return '旅行';
  switch (post.id.split('/')[0]) {
    case '生活': return '生活';
    case 'AI': return 'AI';
    case '碎碎念': return '随笔';
    case '转好文': return '阅读';
    case '电脑技巧':
    case '折腾': return '折腾';
    default: return '技术';
  }
}

export async function allPosts() {
  return (await getCollection('blog')).sort((a, b) =>
    b.data.pubDate.getTime() - a.data.pubDate.getTime()
  );
}

export async function allThoughts() {
  const notes = await getEntry('microcircle', 'thoughts');
  if (!notes) return [];
  return [...notes.data].sort((a, b) => b.pubDate.localeCompare(a.pubDate));
}

export function tagIndex(posts: Entry[]) {
  const index = new Map<string, Entry[]>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      if (!index.has(tag)) index.set(tag, []);
      index.get(tag)!.push(post);
    }
  }
  return Array.from(index, ([name, items]) => ({ name, items }))
    .sort((a, b) => b.items.length - a.items.length);
}

export function travelEntries(posts: Entry[]) {
  return posts.flatMap(post => post.data.trip ? [{ post, trip: post.data.trip }] : []);
}

export function coverUrl(post: Entry) {
  return post.data.trip?.art ?? post.data.cover;
}
