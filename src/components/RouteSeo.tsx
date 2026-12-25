import { useLocation, matchPath } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useSeo } from '../hooks/useSeo';
import routes from '../seo-routes.json';

const base = 'https://entresantos.konnexy.com.br';
const routeMetadata: Record<string, {title: string; description: string}> = routes;

function summary(text?: string, fallback = 'Conheça esta peça de fé artesanal no Ateliê Entre Santos.') {
  return text?.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 160) || fallback;
}

function imageUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value, base);
    return url.protocol === 'https:' ? url.href : undefined;
  } catch { return undefined; }
}

export function RouteSeo() {
  const { pathname } = useLocation();
  const { products, collections, saints, loading } = useData();
  const path = pathname.replace(/\/+$/, '') || '/';
  const canonicalPath = path === '/monte-seu-terco' ? '/personalize' : path;
  const staticRoute = routeMetadata[canonicalPath];
  let meta: Parameters<typeof useSeo>[0] = {
    title: 'Página não encontrada | Ateliê Entre Santos',
    description: 'Voltar para a página inicial do Ateliê Entre Santos.',
    noIndex: true,
  };
  if (staticRoute) {
    meta = { ...staticRoute, canonical: base + canonicalPath };
  } else if (path === '/admin') {
    meta = { title: 'Área administrativa | Ateliê Entre Santos', description: 'Área de acesso restrito.', noIndex: true };
  } else {
    const product = matchPath('/produto/:id', path);
    const collection = matchPath('/colecoes/:slug', path);
    const saint = matchPath('/santos/:slug', path);
    if (product || collection || saint) {
      const item = product
        ? products.find(p => p.id === product.params.id && p.isActive !== false)
        : collection
          ? collections.find(c => c.slug === collection.params.slug && c.is_active)
          : saints.find(s => s.slug === saint?.params.slug && s.is_active);
      if (item) {
        const description = 'description' in item ? item.description : 'history' in item ? item.history : undefined;
        meta = {
          title: `${item.name} | Ateliê Entre Santos`,
          description: summary(description),
          canonical: base + path,
          image: imageUrl(item.image),
        };
      } else if (loading) {
        meta = { title: 'Catálogo | Ateliê Entre Santos', description: 'Conheça o catálogo artesanal.' };
      }
    }
  }
  useSeo(meta);
  return null;
}
