/**
 * Writes /projects and /photography as complete HTML files during `vite build`,
 * so search engines and link previews get each page's own words and tags
 * without running JavaScript. The browser then hydrates the same markup.
 *
 * The files are projects.html and photography.html, not folders: Cloudflare Pages
 * serves those at /projects and /photography, which are the canonical addresses.
 */
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, type Plugin, type ResolvedConfig } from 'vite';
import type { RouteSeoConfig } from '../src/utils/seo';

const PAGES = ['projects', 'photography'] as const;

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replaces exactly one match, or stops the build: a missing tag must not go unnoticed. */
function swap(html: string, find: RegExp, replacement: string): string {
  const count = html.match(new RegExp(find.source, 'g'))?.length ?? 0;
  if (count !== 1) throw new Error(`prerender: expected one ${find} in index.html, found ${count}`);
  return html.replace(find, () => replacement);
}

export function renderDocument(template: string, body: string, seo: RouteSeoConfig): string {
  const meta = (html: string, attr: 'name' | 'property', key: string, content: string) =>
    swap(
      html,
      new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`),
      `<meta ${attr}="${key}" content="${escape(content)}" />`,
    );

  let html = swap(template, /<title>[^<]*<\/title>/, `<title>${escape(seo.title)}</title>`);
  html = swap(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escape(seo.canonicalUrl)}" />`,
  );
  html = meta(html, 'name', 'description', seo.description);
  html = meta(html, 'property', 'og:title', seo.title);
  html = meta(html, 'property', 'og:description', seo.description);
  html = meta(html, 'property', 'og:url', seo.canonicalUrl);
  html = meta(html, 'name', 'twitter:title', seo.title);
  html = meta(html, 'name', 'twitter:description', seo.description);

  // Only the home page draws the portrait.
  html = swap(html, /\s*<link\s+rel="preload"\s+href="\/halftone-morph\.bin"[^>]*>/, '');

  if (seo.breadcrumbs?.length) {
    const json = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: seo.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: b.item,
      })),
    }).replace(/</g, '\\u003c');
    // Same id as utils/seo.ts, which updates this script instead of adding a second one.
    html = swap(
      html,
      /<\/head>/,
      `  <script type="application/ld+json" id="schema-breadcrumbs-jsonld">${json}</script>\n  </head>`,
    );
  }

  return swap(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`);
}

export function prerenderPages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'prerender-pages',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle(error?: Error) {
      if (error) return;
      const outDir = path.resolve(config.root, config.build.outDir);
      // Inside node_modules so the bundle can still import react.
      const temp = path.resolve(config.root, 'node_modules/.prerender');
      try {
        await build({
          root: config.root,
          configFile: false,
          logLevel: 'error',
          publicDir: false,
          resolve: { alias: config.resolve.alias },
          ssr: { noExternal: ['gsap'] },
          build: {
            ssr: 'src/entry-prerender.tsx',
            outDir: temp,
            emptyOutDir: true,
            rollupOptions: { output: { entryFileNames: 'entry.mjs' } },
          },
        });
        const entry = pathToFileURL(path.join(temp, 'entry.mjs')).href;
        const { renderPage } = (await import(`${entry}?t=${Date.now()}`)) as typeof import('../src/entry-prerender');
        const template = await readFile(path.join(outDir, 'index.html'), 'utf8');
        for (const page of PAGES) {
          const { body, seo } = await renderPage(page);
          await writeFile(path.join(outDir, `${page}.html`), renderDocument(template, body, seo));
          config.logger.info(`prerendered /${page}`);
        }
      } finally {
        await rm(temp, { recursive: true, force: true });
      }
    },
  };
}
