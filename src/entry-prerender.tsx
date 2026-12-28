import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import App from './App';
import { SEO_CONFIGS } from './utils/seo';
import type { RouteView } from './site/lib/route';

/** Used by scripts/prerender.ts while building. It never ships to the browser. */
export async function renderPage(view: Exclude<RouteView, 'home'>) {
  const { prelude } = await prerender(
    <StrictMode>
      <App at={view} />
    </StrictMode>,
    {
      // Keep the page's content in place instead of streaming it in through a script.
      progressiveChunkSize: Infinity,
      onError: (error) => {
        throw error;
      },
    },
  );
  return { body: await new Response(prelude).text(), seo: SEO_CONFIGS[view] };
}
