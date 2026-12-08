CREATE TABLE public.cms_release_batches (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), status text NOT NULL DEFAULT 'dispatching' CHECK (status IN ('dispatching','running','succeeded','failed')), run_id text, revision text, error text, created_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz);
GRANT ALL ON public.cms_release_batches TO service_role;
ALTER TABLE public.cms_release_batches ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.cms_release_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entity text NOT NULL CHECK(entity IN ('blog','product')), entity_id uuid NOT NULL, paths text[] NOT NULL, status text NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','running','live','failed')), attempts integer NOT NULL DEFAULT 0, batch_id uuid REFERENCES public.cms_release_batches(id), error text, created_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz);
GRANT SELECT ON public.cms_release_events TO authenticated;
GRANT ALL ON public.cms_release_events TO service_role;
ALTER TABLE public.cms_release_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY cms_release_read ON public.cms_release_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_permission(auth.uid(), CASE WHEN entity='blog' THEN 'blog' ELSE 'products' END));
CREATE INDEX cms_release_pending ON public.cms_release_events(status,created_at);
CREATE OR REPLACE FUNCTION public.capture_cms_release() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE before_row jsonb; after_row jsonb; paths text[] := '{}'; row_data jsonb; active boolean; prefix text; language text;
BEGIN
 IF TG_OP<>'INSERT' THEN before_row:=to_jsonb(OLD); END IF;
 IF TG_OP<>'DELETE' THEN after_row:=to_jsonb(NEW); END IF;
 IF TG_OP='UPDATE' AND (before_row-'updated_at')=(after_row-'updated_at') THEN RETURN NEW; END IF;
 FOREACH row_data IN ARRAY ARRAY[before_row,after_row] LOOP
 IF row_data IS NULL THEN CONTINUE; END IF;
 active:=CASE WHEN TG_TABLE_NAME='blog_posts' THEN row_data->>'status'='published' ELSE (row_data->>'is_active')::boolean END;
 IF NOT coalesce(active,false) OR row_data->>'slug' !~ '^[a-z0-9]+(-[a-z0-9]+)*$' THEN CONTINUE; END IF;
 IF TG_TABLE_NAME='blog_posts' THEN
 language:=row_data->>'language'; IF language NOT IN ('en','ar','de','es','pt','fr') THEN CONTINUE; END IF;
 prefix:=CASE WHEN language='en' THEN '' ELSE '/'||language END; paths:=array_append(paths,prefix||'/blog/'||(row_data->>'slug'));
 ELSE
 FOREACH language IN ARRAY ARRAY['en','ar','de','es','pt','fr'] LOOP
 prefix:=CASE WHEN language='en' THEN '' ELSE '/'||language END; paths:=array_append(paths,prefix||'/products/'||(row_data->>'slug'));
 END LOOP;
 END IF;
 END LOOP;
 IF cardinality(paths)>0 THEN INSERT INTO public.cms_release_events(entity,entity_id,paths) VALUES (CASE WHEN TG_TABLE_NAME='blog_posts' THEN 'blog' ELSE 'product' END,(coalesce(after_row,before_row)->>'id')::uuid,ARRAY(SELECT DISTINCT unnest(paths))); END IF;
 RETURN coalesce(NEW,OLD);
END $$;
REVOKE ALL ON FUNCTION public.capture_cms_release() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER cms_blog_release AFTER INSERT OR UPDATE OR DELETE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.capture_cms_release();
CREATE TRIGGER cms_product_release AFTER INSERT OR UPDATE OR DELETE ON public.products FOR EACH ROW EXECUTE FUNCTION public.capture_cms_release();
CREATE OR REPLACE FUNCTION public.wake_cms_release() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN PERFORM net.http_post(url:='https://gianldlquknsdhfpqqfe.supabase.co/functions/v1/cms-release',headers:='{"Content-Type":"application/json"}'::jsonb,body:=jsonb_build_object('action','wake','event_id',NEW.id),timeout_milliseconds:=10000); RETURN NEW;
EXCEPTION WHEN OTHERS THEN RAISE WARNING 'Content release wake unavailable; event retained'; RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.wake_cms_release() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER cms_release_wake AFTER INSERT ON public.cms_release_events FOR EACH ROW EXECUTE FUNCTION public.wake_cms_release();
CREATE OR REPLACE FUNCTION public.claim_cms_release() RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE batch uuid;
BEGIN PERFORM pg_advisory_xact_lock(823604);
UPDATE public.cms_release_batches SET status='failed',error='Deployment timeout',finished_at=now() WHERE status IN ('dispatching','running') AND created_at<now()-interval '2 hours';
UPDATE public.cms_release_events e SET status=CASE WHEN attempts<3 THEN 'queued' ELSE 'failed' END,error='Deployment timeout' FROM public.cms_release_batches b WHERE e.batch_id=b.id AND e.status='running' AND b.status='failed';
IF EXISTS(SELECT 1 FROM public.cms_release_batches WHERE status IN ('dispatching','running')) THEN RETURN NULL; END IF;
IF NOT EXISTS(SELECT 1 FROM public.cms_release_events WHERE status='queued') THEN RETURN NULL; END IF;
INSERT INTO public.cms_release_batches DEFAULT VALUES RETURNING id INTO batch;
UPDATE public.cms_release_events SET status='running',batch_id=batch,attempts=attempts+1,error=NULL WHERE status='queued'; RETURN batch;
END $$;
REVOKE ALL ON FUNCTION public.claim_cms_release() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_cms_release() TO service_role;
CREATE OR REPLACE FUNCTION public.finish_cms_release(p_batch uuid,p_success boolean,p_run text,p_revision text,p_error text DEFAULT NULL) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN PERFORM pg_advisory_xact_lock(823604);
UPDATE public.cms_release_batches SET status=CASE WHEN p_success THEN 'succeeded' ELSE 'failed' END,run_id=p_run,revision=p_revision,error=p_error,finished_at=now() WHERE id=p_batch AND status IN ('dispatching','running') AND (run_id IS NULL OR run_id=p_run);
IF NOT FOUND THEN RETURN false; END IF;
UPDATE public.cms_release_events SET status=CASE WHEN p_success THEN 'live' WHEN attempts<3 THEN 'queued' ELSE 'failed' END,error=p_error,finished_at=CASE WHEN p_success THEN now() ELSE NULL END WHERE batch_id=p_batch AND status='running'; RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.finish_cms_release(uuid,boolean,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_cms_release(uuid,boolean,text,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.retry_cms_release(p_event uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE event public.cms_release_events;
BEGIN SELECT * INTO event FROM public.cms_release_events WHERE id=p_event;
IF NOT FOUND OR NOT (public.has_role(auth.uid(),'admin') OR public.has_permission(auth.uid(),CASE WHEN event.entity='blog' THEN 'blog' ELSE 'products' END)) THEN RAISE EXCEPTION 'Forbidden'; END IF;
UPDATE public.cms_release_events SET status='queued',attempts=0,batch_id=NULL,error=NULL WHERE id=p_event AND status='failed'; RETURN p_event;
END $$;
REVOKE ALL ON FUNCTION public.retry_cms_release(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.retry_cms_release(uuid) TO authenticated;