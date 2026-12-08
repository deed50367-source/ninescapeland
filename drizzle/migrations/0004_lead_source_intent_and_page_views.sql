ALTER TABLE public.inquiries
  ADD COLUMN IF NOT EXISTS lead_source text,
  ADD COLUMN IF NOT EXISTS source_page text,
  ADD COLUMN IF NOT EXISTS landing_page text,
  ADD COLUMN IF NOT EXISTS referrer text,
  ADD COLUMN IF NOT EXISTS utm_source text,
  ADD COLUMN IF NOT EXISTS utm_medium text,
  ADD COLUMN IF NOT EXISTS utm_campaign text,
  ADD COLUMN IF NOT EXISTS intent text;

ALTER TABLE public.inquiries ADD CONSTRAINT inquiries_intent_check CHECK (intent IS NULL OR intent IN ('hot','warm','cold'));

DROP POLICY IF EXISTS "Anyone can submit inquiries with validation" ON public.inquiries;
CREATE POLICY "Anyone can submit inquiries with validation" ON public.inquiries FOR INSERT TO anon, authenticated
WITH CHECK (((status IS NULL) OR (status = 'new')) AND name IS NOT NULL AND email IS NOT NULL AND country IS NOT NULL AND project_type IS NOT NULL AND intent IS NULL);

CREATE TABLE public.site_page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  visit_id text NOT NULL,
  path text NOT NULL,
  language text,
  referrer_host text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  device text
);
CREATE INDEX site_page_views_created_at_idx ON public.site_page_views (created_at DESC);

GRANT INSERT ON public.site_page_views TO anon, authenticated;
GRANT SELECT ON public.site_page_views TO authenticated;
GRANT ALL ON public.site_page_views TO service_role;
ALTER TABLE public.site_page_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors can record page views" ON public.site_page_views FOR INSERT TO anon, authenticated
WITH CHECK (length(visit_id) BETWEEN 8 AND 64 AND length(path) BETWEEN 1 AND 300 AND path NOT LIKE '/admin%'
  AND coalesce(length(referrer_host),0) <= 255 AND coalesce(length(utm_source),0) <= 100 AND coalesce(length(utm_medium),0) <= 100 AND coalesce(length(utm_campaign),0) <= 150 AND coalesce(length(language),0) <= 10 AND coalesce(length(device),0) <= 20);

CREATE POLICY "Permitted staff can view page views" ON public.site_page_views FOR SELECT TO authenticated
USING (public.has_permission(auth.uid(), 'inquiries'));