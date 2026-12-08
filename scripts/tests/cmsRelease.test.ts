import { describe, test, expect } from 'bun:test';
import { trustedReleaseClaims,releaseRepository } from '../../supabase/functions/cms-release/rules';
import { releaseRouteInventory,retiredRouteRules,releaseSitemap } from '../lib/cmsReleaseInventory.mjs';
describe('CMS release routing and identity',()=>{
 test('only the production workflow and branch may acknowledge release',()=>{
  const c={repository:releaseRepository,ref:'refs/heads/main',workflow_ref:`${releaseRepository}/.github/workflows/deploy.yml@refs/heads/main`,event_name:'workflow_dispatch',run_id:'1234',sha:'a'.repeat(40)};
  expect(trustedReleaseClaims(c)).toBe(true);
  for(const replacement of [{repository:'attacker/repo'},{ref:'refs/heads/other'},{workflow_ref:'other'},{event_name:'pull_request'},{run_id:'abc'}]) expect(trustedReleaseClaims({...c,...replacement})).toBe(false);
  expect(trustedReleaseClaims({...c,workflow_ref:`${releaseRepository}/.github/workflows/cms-release-recovery.yml@refs/heads/main`,event_name:'schedule'})).toBe(true);
 });
 test('a newly published slug is captured without being present in code',()=>{
  const r=releaseRouteInventory(['/faq','/products/soft-play'],{posts:[{slug:'new-post',language:'de',status:'published'}],products:[{slug:'new-item',is_active:true}],previousPaths:[]});
  expect(r.allowed).toContain('/de/blog/new-post');expect(r.allowed).toContain('/fr/products/new-item');expect(r.allowed).toContain('/products/soft-play');
 });
 test('withdrawn and renamed content cannot be served from old static files',()=>{
  const r=releaseRouteInventory(['/blog/old-post','/faq','/products/soft-play'],{posts:[{slug:'new-post',language:'en',status:'published'},{slug:'draft-post',language:'en',status:'draft'}],products:[{slug:'soft-play',is_active:false},{slug:'old-item',is_active:false}],previousPaths:['/blog/old-post','/products/old-item']});
  expect(r.blocked).toContain('/blog/old-post');expect(r.blocked).toContain('/blog/draft-post');expect(r.blocked).toContain('/products/old-item');expect(r.allowed).not.toContain('/blog/old-post');expect(r.allowed).toContain('/products/soft-play');
  const rules=retiredRouteRules(r.blocked);expect(rules).toContain('[R=404,L]');expect(rules).not.toContain('REQUEST_FILENAME');
  const pattern=rules.match(/RewriteRule (\S+)/)?.[1];if(!pattern)throw new Error('Retired route rule missing');
  expect(new RegExp(pattern).test('blog/old-post/index.html')).toBe(true);
  expect(new RegExp(pattern).test('blog/old-post-other')).toBe(false);
 });
 test('sitemap removes retired content and includes new public URLs',()=>{
  const xml='<urlset><url><loc>https://indoorplaygroundsolution.com/blog/old-post</loc></url><url><loc>https://indoorplaygroundsolution.com/faq</loc></url></urlset>';
  const result=releaseSitemap(xml,['/faq','/de/blog/new-post'],['/blog/old-post'],'2026-12-08');expect(result).not.toContain('/blog/old-post');expect(result).toContain('/de/blog/new-post');expect(result).toContain('2026-12-08');expect(result).toContain('/faq');
 });
});
