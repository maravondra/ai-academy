import { copyFileSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import type { AstroIntegration } from 'astro';
import { unified } from '@astrojs/markdown-remark';
import remarkDirective from 'remark-directive';
import { codeTitleTransformer, remarkCodeBlocks } from './src/markdown/code-blocks.ts';
import { remarkLearningDirectives } from './src/markdown/directives.ts';
import { remarkContentLinks } from './src/markdown/links.ts';
import { validateContent } from './src/utils/content-files.ts';

/** Stops every production build that contains invalid content and provides Mermaid as a local file. */
const academy: AstroIntegration = {
  name: 'academy',
  hooks: {
    'astro:config:setup': ({ command, logger }) => {
      mkdirSync('public/vendor', { recursive: true });
      copyFileSync('node_modules/mermaid/dist/mermaid.min.js', 'public/vendor/mermaid.min.js');
      if (command !== 'build' && command !== 'dev') return;
      const { problems } = validateContent();
      problems.forEach((problem) => logger.error(problem));
      if (problems.length && command === 'build') throw new Error(`Content validation failed (${problems.length}).`);
    },
  },
};

const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  output: 'static',
  trailingSlash: 'always',
  integrations: [academy],
  build: { inlineStylesheets: 'never', assets: 'assets' },
  vite: { build: { assetsInlineLimit: 0 } },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkDirective, remarkLearningDirectives, remarkCodeBlocks, [remarkContentLinks, { base }]],
      smartypants: false,
    }),
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-default' },
      defaultColor: false,
      transformers: [codeTitleTransformer],
    },
  },
});
