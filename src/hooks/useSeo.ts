import { useEffect } from 'react';

interface SeoProps {
  title: string;
  description: string;
  canonical?: string;
  noIndex?: boolean;
  image?: string;
}

const SITE_BASE = 'https://entresantos.konnexy.com.br';
const DEFAULT_IMAGE = SITE_BASE + '/og-image.png';

function updateMeta(key: 'name' | 'property', name: string, value: string | undefined) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${key}="${name}"]`);
  if (!value) { tag?.remove(); return; }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(key, name);
    document.head.appendChild(tag);
  }
  tag.content = value;
}

export function useSeo({ title, description, canonical, noIndex = false, image = DEFAULT_IMAGE }: SeoProps) {
  useEffect(() => {
    document.title = title;
    updateMeta('name', 'title', title);
    updateMeta('name', 'description', description);
    updateMeta('name', 'robots', noIndex ? 'noindex, follow' : 'index, follow');
    updateMeta('property', 'og:title', title);
    updateMeta('property', 'og:description', description);
    updateMeta('name', 'twitter:title', title);
    updateMeta('name', 'twitter:description', description);
    updateMeta('property', 'og:image', image);
    updateMeta('name', 'twitter:image', image);
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonical;
    } else link?.remove();
    updateMeta('property', 'og:url', canonical);
    updateMeta('name', 'twitter:url', canonical);
  }, [title, description, canonical, noIndex, image]);
}
