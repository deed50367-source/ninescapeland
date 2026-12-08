import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@5';
import { releaseRepository, releaseAudience, trustedReleaseClaims } from './rules.ts';
const jwks = createRemoteJWKSet(new URL('https://token.actions.githubusercontent.com/.well-known/jwks'));
const bodySchema = z.discriminatedUnion('action', [
 z.object({ action: z.literal('wake'), event_id: z.string().uuid() }),
 z.object({ action: z.literal('retry'), event_id: z.string().uuid() }),
 z.object({ action: z.literal('inventory'), batch_id: z.string().uuid().optional() }),
 z.object({ action: z.literal('complete'), batch_id: z.string().uuid().optional(), success: z.boolean() }),
]);
const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
Deno.serve(async req => {
 if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
 if (req.method !== 'POST') return respond({ error: 'Method not allowed' }, 405);
 try {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return respond({ error: 'Invalid release request' }, 400);
  const input = parsed.data;
  const url = Deno.env.get('SUPABASE_URL'); const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const gatewayKey = Deno.env.get('LOVABLE_API_KEY'); const githubKey = Deno.env.get('GITHUB_API_KEY');
  if (!url || !service || !gatewayKey || !githubKey) return respond({ error: 'Release configuration missing' }, 503);
  const db = createClient(url, service, { auth: { persistSession: false } });
  const checked = async (result: any) => { if (result.error) throw new Error('Release database operation failed'); return result.data; };
  const github = async (path: string, options: RequestInit = {}) => {
   const response = await fetch(`https://connector-gateway.lovable.dev/github/repos/${releaseRepository}/${path}`, { ...options,
    headers: { Authorization: `Bearer ${gatewayKey}`, 'X-Connection-Api-Key': githubKey, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000) });
   const text = await response.text();
   if (!response.ok) { console.error('GitHub release error', response.status, text); throw new Error(`GitHub HTTP ${response.status}: ${text}`); }
   return text ? JSON.parse(text) : null;
  };
  const dispatch = async () => {
   // New server code can arrive before Git sync. Never dispatch inputs an old workflow cannot accept.
   const file = await github('contents/.github/workflows/deploy.yml?ref=main');
   if (!atob(file.content.replace(/\s/g, '')).includes('cms_batch_id:')) return { status: 'waiting_for_workflow_sync' };
   const batch = await checked(await db.rpc('claim_cms_release'));
   if (!batch) return { status: 'idle_or_busy' };
   try {
    await github('actions/workflows/deploy.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { cms_batch_id: batch } }) });
    return { status: 'dispatched', batch_id: batch };
   } catch (error) {
    await checked(await db.rpc('finish_cms_release', { p_batch: batch, p_success: false, p_run: null, p_revision: null, p_error: 'GitHub dispatch failed; retry available' }));
    throw error;
   }
  };
  if (input.action === 'retry') {
   const header = req.headers.get('Authorization'); const anon = Deno.env.get('SUPABASE_ANON_KEY');
   if (!header?.startsWith('Bearer ') || !anon) return respond({ error: 'Unauthorized' }, 401);
   const client = createClient(url, anon, { global: { headers: { Authorization: header } } });
   const { data, error } = await client.auth.getClaims(header.slice(7));
   if (error || !data?.claims) return respond({ error: 'Unauthorized' }, 401);
   const result = await client.rpc('retry_cms_release', { p_event: input.event_id });
   if (result.error) return respond({ error: 'Forbidden' }, 403);
   return respond(await dispatch());
  }
  if (input.action === 'wake') {
   // Only a genuine queued event can wake the service. No user-supplied repository or workflow is accepted.
   const event = await checked(await db.from('cms_release_events').select('id,status').eq('id', input.event_id).maybeSingle());
   if (!event || event.status !== 'queued') return respond({ status: 'not_pending' });
   return respond(await dispatch());
  }
  const token = req.headers.get('Authorization')?.replace(/^Bearer /, '');
  if (!token) return respond({ error: 'GitHub identity required' }, 401);
  let claims;
  try { claims = (await jwtVerify(token, jwks, { issuer: 'https://token.actions.githubusercontent.com', audience: releaseAudience })).payload; }
  catch { return respond({ error: 'Invalid GitHub identity' }, 401); }
  if (!trustedReleaseClaims(claims)) return respond({ error: 'Untrusted release workflow' }, 403);
  if (String(claims.workflow_ref).includes('/cms-release-recovery.yml@') && (input.action !== 'complete' || input.batch_id)) return respond({ error: 'Recovery cannot acknowledge release batches' }, 403);
  const run = String(claims.run_id); const revision = String(claims.sha);
  if (input.action === 'complete') {
   if (input.batch_id) await checked(await db.rpc('finish_cms_release', { p_batch: input.batch_id, p_success: input.success, p_run: run, p_revision: revision, p_error: input.success ? null : 'Production deployment or acceptance failed' }));
   return respond(await dispatch());
  }
  if (input.batch_id) {
   const batch = await checked(await db.from('cms_release_batches').update({ status: 'running', run_id: run, revision }).eq('id', input.batch_id).eq('status','dispatching').is('run_id',null).select('id').maybeSingle());
   if (!batch) return respond({ error: 'Batch already claimed or expired' }, 409);
  }
  const allRows = async (table: string, columns: string) => {
   const rows = []; for (let i=0;;i+=1000) { const batch = await checked(await db.from(table).select(columns).order('id').range(i,i+999)); rows.push(...batch); if(batch.length<1000) return rows; }
  };
  const [posts, products, events] = await Promise.all([allRows('blog_posts','id,slug,language,status'), allRows('products','id,slug,is_active'), allRows('cms_release_events','id,paths')]);
  return respond({ posts, products, previousPaths: [...new Set(events.flatMap(e => e.paths))] });
 } catch (error) {
  console.error('Content release failed', error instanceof Error ? error.message : 'Unknown error');
  return respond({ error: error instanceof Error ? error.message : 'Content release unavailable' }, 503);
 }
});
