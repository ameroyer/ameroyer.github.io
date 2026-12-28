import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { rehypeHeadingIds } from '@astrojs/markdown-remark';
import { rehypeIcons, rehypePost } from './src/post.mjs';

export default defineConfig({
  site: 'https://ameroyer.github.io',
  output: 'static',
  // The old tabs are now sections of the home page
  redirects: {
    '/publications': '/#papers',
    '/portfolio': '/#portfolio',
    '/cv': '/#cv',
  },
  integrations: [
    mdx({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex, rehypeIcons, rehypeHeadingIds, rehypePost],
  },
});
