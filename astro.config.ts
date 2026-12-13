import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';
import type { Heading, Root } from 'mdast';

// Older posts often start at ###. Keep the author's nesting and reserve h1 for the page title.
function articleHeadings() {
  return (tree: Root) => {
    const levels: number[] = [];
    for (const node of tree.children) {
      if (node.type !== 'heading') continue;
      while (levels.length && levels[levels.length - 1] >= node.depth) levels.pop();
      levels.push(node.depth);
      node.depth = Math.min(6, levels.length + 1) as Heading['depth'];
    }
  };
}

export default defineConfig({
  site: 'https://sailor.icu',
  devToolbar: { enabled: false },
  integrations: [tailwind(), vue(), mdx()],
  legacy: { collections: true },
  markdown: { remarkPlugins: [articleHeadings], shikiConfig: { theme: 'github-dark', wrap: false } },
  server: {
    headers: {
      'Content-Security-Policy':
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' giscus.app; frame-src 'self' giscus.app",
    },
  },
});
