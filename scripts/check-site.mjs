import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'parse5';

function listFiles(dir, prefix = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const name = prefix + '/' + entry.name;
    return entry.isDirectory() ? listFiles(dir + '/' + entry.name, name) : [name];
  });
}

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}

const read = path => readFileSync(path, 'utf8');
const files = new Set(listFiles('dist'));
const pages = new Map();
const references = [];
const origin = 'https://journal.test';

for (const path of files) {
  if (!path.endsWith('.html')) continue;
  const page = path.replace(/\/index\.html$/, '') || '/';
  const ids = new Set();
  pages.set(page, ids);
  let titles = 0;
  let level = 0;
  for (const { tagName, attrs } of elements(parse(read('dist' + path)))) {
    if (tagName === 'h1') titles++;
    if (/^h[1-6]$/.test(tagName)) {
      const depth = Number(tagName[1]);
      assert.ok(depth <= level + 1, `${page} skips a heading level before ${tagName}`);
      level = depth;
    }
    for (const { name, value } of attrs) {
      if (name === 'id') {
        assert.ok(!ids.has(value), `${page} duplicates #${value}`);
        ids.add(value);
      }
      if (['href', 'src', 'data-day', 'data-night'].includes(name)) {
        references.push({ page, href: value });
      }
    }
  }
  assert.equal(titles, 1, `${page} should have one page heading`);
}

const posts = listFiles('src/content/blog')
  .filter(path => /\.mdx?$/.test(path))
  .map(path => '/blog' + path.replace(/\.mdx?$/, ''));
const notes = JSON.parse(read('src/content/microcircle/thoughts.json'));
const index = JSON.parse(read('dist/search.json'));
const indexed = new Set(index.map(item => item.href));
assert.equal(indexed.size, index.length, 'Duplicate search results');
assert.equal(index.length, posts.length + notes.length, 'Search index is incomplete');
for (const post of posts) assert.ok(indexed.has(post), `Search is missing ${post}`);
for (const note of notes) {
  if (note.article) assert.ok(indexed.has('/blog/' + note.article), `Unknown article in note ${note.pubDate}`);
  const id = 'note-' + note.pubDate.replace(/\D/g, '');
  assert.ok(indexed.has('/microcircle#' + id), `Search is missing ${id}`);
}
for (const href of indexed) references.push({ page: '/search.json', href });

// Use the exact names in dist even on a case-insensitive filesystem.
for (const { page, href } of references) {
  const url = new URL(href, origin + page);
  if (url.origin !== origin) continue;
  const path = decodeURIComponent(url.pathname).replace(/\/$/, '') || '/';
  if (files.has(path) && !pages.has(path)) continue;
  assert.ok(pages.has(path), `${page} links to a missing page or asset: ${href}`);
  const id = decodeURIComponent(url.hash.slice(1));
  if (id) assert.ok(pages.get(path).has(id), `${page} links to a missing anchor: ${href}`);
}

console.log(`Verified ${pages.size} pages, ${posts.length} posts, ${notes.length} short notes and ${references.length} references.`);
