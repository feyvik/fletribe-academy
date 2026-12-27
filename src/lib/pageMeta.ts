import { useEffect } from 'react';

function setTag(selector: string, create: () => HTMLElement, attribute: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.append(el);
  }
  el.setAttribute(attribute, value);
}

const element = (tag: string, attrs: Record<string, string>) => () => Object.assign(document.createElement(tag), attrs) as HTMLElement;

/**
 * Title and search-engine details for the public pages (sign-in and certificate checks).
 * Pages behind the login only set document.title: robots.txt keeps search engines out of them.
 * canonical is this page's own path; noindex keeps a page out of search results.
 */
export function usePageMeta({ title, description, canonical, noindex = false }: {
  title: string;
  description: string;
  canonical: string;
  noindex?: boolean;
}) {
  useEffect(() => {
    document.title = title;
    const original = document.head.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
    setTag('meta[name="description"]', element('meta', { name: 'description' }), 'content', description);
    setTag('link[rel="canonical"]', element('link', { rel: 'canonical' }), 'href', (import.meta.env.VITE_SITE_URL || location.origin).replace(/\/$/, '') + canonical);
    if (noindex) setTag('meta[name="robots"]', element('meta', { name: 'robots' }), 'content', 'noindex');
    return () => {
      setTag('meta[name="description"]', element('meta', { name: 'description' }), 'content', original);
      document.head.querySelector('link[rel="canonical"]')?.remove();
      document.head.querySelector('meta[name="robots"]')?.remove();
    };
  }, [title, description, canonical, noindex]);
}
