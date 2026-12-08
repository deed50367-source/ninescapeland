import { cmsPublicRoutes, productionFallbackRules } from './productionRouting.mjs';
const cmsPath = path => /^(?:\/(?:ar|de|es|pt|fr))?\/(?:blog|products)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path);
const blogPath = path => /^(?:\/(?:ar|de|es|pt|fr))?\/blog\//.test(path);
const staticProduct = path => /^(?:\/(?:ar|de|es|pt|fr))?\/products\/(?:indoor-playground|trampoline-park|ninja-course|soft-play)$/.test(path);
export function releaseRouteInventory(registered, inventory) {
 const current = cmsPublicRoutes(inventory.posts, inventory.products);
 const all = cmsPublicRoutes(inventory.posts.map(p=>({...p,status:'published'})),inventory.products.map(p=>({...p,is_active:true})));
 const dynamic = new Set([...all,...inventory.previousPaths.filter(cmsPath)]);
 const active = new Set(current);
 const retired = [...dynamic].filter(path=>!active.has(path) && !staticProduct(path));
 // Blogs are always CMS-backed; static product category pages stay registered even with a same-slug inactive CMS row.
 const allowed = [...new Set([...registered.filter(p=>!blogPath(p) && !retired.includes(p)),...current])];
 const blocked = [...new Set([...retired,...registered.filter(p=>blogPath(p)&&!active.has(p))])];
 return { allowed, blocked };
}
export function retiredRouteRules(paths) {
 return productionFallbackRules(paths).replace(/\/index\.html \[L\]/g, '- [R=404,L]').replace(/\)\/\?\$/g, ')(?:/index\\.html)?/?$').replace(/  RewriteCond %\{REQUEST_FILENAME\} !-[fd]\n/g, '');
}
export function releaseSitemap(xml, allowed, blocked, date) {
 const excluded = new Set(blocked);
 let output = xml.replace(/\s*<url>[\s\S]*?<\/url>/g, entry=>{const loc=entry.match(/<loc>([^<]+)<\/loc>/)?.[1];return loc&&excluded.has(new URL(loc).pathname)?'':entry;});
 const present = new Set([...output.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
 const additions = allowed.filter(p=>cmsPath(p)&&!present.has(p)).map(p=>`  <url><loc>https://indoorplaygroundsolution.com${p}</loc><lastmod>${date}</lastmod></url>`).join('\n');
 return output.replace('</urlset>',`${additions}\n</urlset>`);
}
