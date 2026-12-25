import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// Gerar os metadados das páginas estáticas diretamente no HTML inicial.
// Não consultar o banco nem copiar preço/estoque de catálogo para a construção.
const base = 'https://entresantos.konnexy.com.br';
const routes = JSON.parse(await readFile('src/seo-routes.json', 'utf8'));
const source = await readFile('dist/index.html', 'utf8');
const escape = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const generic = { title: 'Catálogo | Ateliê Entre Santos', description: 'Explore o catálogo de peças artesanais do Ateliê Entre Santos.' };

function render({ title, description }, canonical, noindex = false) {
  let html = source.replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`);
  for (const key of ['name="title"', 'property="og:title"', 'name="twitter:title"']) {
    html = html.replace(new RegExp(`(<meta ${key} content=").*?(")`), (_,a,b)=>a+escape(title)+b);
  }
  for (const key of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    html = html.replace(new RegExp(`(<meta ${key} content=").*?(")`), (_,a,b)=>a+escape(description)+b);
  }
  html = html.replace(/(<meta name="robots" content=").*?(")/, (_,a,b)=>a+(noindex?'noindex, follow':'index, follow')+b);
  if (canonical) {
    html = html.replace(/(<link rel="canonical" href=").*?(")/, (_,a,b)=>a+escape(canonical)+b);
    html = html.replace(/(<meta (?:property="og:url"|name="twitter:url") content=").*?(")/g,(_,a,b)=>a+escape(canonical)+b);
  } else {
    html = html.replace(/<link rel="canonical"[^>]*>\s*/,'').replace(/<meta (?:property="og:url"|name="twitter:url")[^>]*>\s*/g,'');
  }
  html = html.replace(/(<noscript>\s*<main><h1>)[^<]*(<\/h1><p>)[^<]*(<\/p>)/, (_,a,b,z)=>a+escape(title)+b+escape(description)+z);
  assert.ok(html.includes(`<title>${escape(title)}</title>`), 'title não gerado');
  assert.ok(html.includes(`name="description" content="${escape(description)}"`), 'description não gerada');
  assert.ok(html.includes(`name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}"`), 'robots não gerado');
  assert.equal((html.match(/rel="canonical"/g) || []).length, canonical ? 1 : 0, 'canonical incoerente');
  if (canonical) assert.ok(html.includes(`rel="canonical" href="${escape(canonical)}"`), 'canonical não gerado');
  return html;
}
for (const [path, meta] of Object.entries(routes)) {
  const canonical = base + path;
  if (path === '/') await writeFile('dist/index.html', render(meta, canonical));
  else {
    const folder = join('dist', path.slice(1));
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, 'index.html'), render(meta, canonical));
  }
}
await writeFile('dist/catalog-shell.html', render(generic));
await writeFile('dist/unlisted-shell.html', render({title:'Área do site | Ateliê Entre Santos',description:'Acesso ou página não encontrada.'}, undefined, true));
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + Object.keys(routes).map(path => '  <url><loc>' + escape(base + path) + '</loc></url>').join('\n') + '\n</urlset>\n';
await writeFile('dist/sitemap.xml', sitemap);
