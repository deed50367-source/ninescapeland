import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, RefreshCw } from "lucide-react";
import { channelOf, formLabel, INTENT_LABELS } from "@/lib/leadSource";

interface View { created_at: string; visit_id: string; path: string; language: string | null; referrer_host: string | null; utm_source: string | null; utm_medium: string | null; device: string | null }
interface Lead { created_at: string; lead_source: string | null; source_page: string | null; referrer: string | null; utm_source: string | null; utm_medium: string | null; intent: string | null }

const MAX_ROWS = 20000;
const count = <T,>(rows: T[], key: (r: T) => string) => {
  const m = new Map<string, number>();
  rows.forEach(r => m.set(key(r), (m.get(key(r)) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

const RankList = ({ title, rows, total }: { title: string; rows: [string, number][]; total: number }) => (
  <Card>
    <CardHeader className="pb-3"><CardTitle className="text-base">{title}</CardTitle></CardHeader>
    <CardContent className="space-y-2">
      {rows.length === 0 && <p className="text-sm text-muted-foreground">No data yet</p>}
      {rows.slice(0, 10).map(([label, n]) => (
        <div key={label} className="space-y-1">
          <div className="flex justify-between gap-3 text-sm"><span className="truncate" title={label}>{label}</span><span className="tabular-nums text-muted-foreground">{n}</span></div>
          <div className="h-1.5 rounded bg-muted"><div className="h-1.5 rounded bg-primary" style={{ width: `${total ? Math.max(2, (n / total) * 100) : 0}%` }} /></div>
        </div>
      ))}
    </CardContent>
  </Card>
);

const AdminVisitorsTab = () => {
  const [days, setDays] = useState("7");
  const [views, setViews] = useState<View[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [truncated, setTruncated] = useState(false);

  const load = async () => {
    setLoading(true); setError(null);
    const since = new Date(Date.now() - Number(days) * 86400000).toISOString();
    try {
      const all: View[] = [];
      for (let from = 0; from < MAX_ROWS; from += 1000) {
        const { data, error } = await supabase.from("site_page_views").select("created_at,visit_id,path,language,referrer_host,utm_source,utm_medium,device").gte("created_at", since).order("created_at", { ascending: false }).range(from, from + 999);
        if (error) throw error;
        all.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
      const { data: leadRows, error: leadError } = await supabase.from("inquiries").select("created_at,lead_source,source_page,referrer,utm_source,utm_medium,intent").gte("created_at", since);
      if (leadError) throw leadError;
      setViews(all); setLeads(leadRows ?? []); setTruncated(all.length >= MAX_ROWS);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load visitor data");
    } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [days]);

  const stats = useMemo(() => {
    const firstViews = new Map<string, View>();
    [...views].reverse().forEach(v => { if (!firstViews.has(v.visit_id)) firstViews.set(v.visit_id, v); });
    const visits = [...firstViews.values()];
    const byDay = count(views, v => v.created_at.slice(0, 10)).sort((a, b) => a[0].localeCompare(b[0]));
    return {
      visits: visits.length,
      pages: count(views, v => v.path),
      landing: count(visits, v => v.path),
      channels: count(visits, v => channelOf({ referrer: v.referrer_host, utm_source: v.utm_source, utm_medium: v.utm_medium })),
      referrers: count(visits.filter(v => v.referrer_host), v => v.referrer_host!),
      languages: count(visits, v => (v.language ?? "en").toUpperCase()),
      devices: count(visits, v => v.device ?? "unknown"),
      byDay,
      leadChannels: count(leads, l => channelOf(l)),
      leadForms: count(leads, l => formLabel(l.lead_source)),
      leadPages: count(leads.filter(l => l.source_page), l => l.source_page!),
      leadIntent: count(leads, l => (l.intent ? INTENT_LABELS[l.intent] : "Not rated")),
    };
  }, [views, leads]);
  const maxDay = Math.max(1, ...stats.byDay.map(d => d[1]));
  const conversion = stats.visits ? ((leads.length / stats.visits) * 100).toFixed(2) : "0.00";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Visitor Analytics</h2>
          <p className="text-muted-foreground">Live-site page views and where leads come from. Admin and preview traffic is excluded.</p>
        </div>
        <div className="flex gap-2">
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-36" aria-label="Date range"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Last 24 hours</SelectItem>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => void load()}><RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />Refresh</Button>
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {loading ? <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div> : (
        <>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {[["Page views", views.length], ["Visits", stats.visits], ["Leads", leads.length], ["Lead rate", `${conversion}%`]].map(([label, value]) => (
              <Card key={label as string}><CardContent className="pt-6"><p className="text-sm text-muted-foreground">{label}</p><p className="text-3xl font-bold tabular-nums">{value}</p></CardContent></Card>
            ))}
          </div>
          {truncated && <p className="text-xs text-muted-foreground">Showing the latest {MAX_ROWS.toLocaleString()} page views; choose a shorter range for complete totals.</p>}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Page views per day</CardTitle></CardHeader>
            <CardContent>
              {stats.byDay.length === 0 ? <p className="text-sm text-muted-foreground">No page views recorded in this range yet. Tracking starts once the latest site version is published.</p> : (
                <div className="flex h-40 items-end gap-1">
                  {stats.byDay.map(([day, n]) => (
                    <div key={day} className="flex-1 min-w-0 flex flex-col items-center gap-1" title={`${day}: ${n}`}>
                      <div className="w-full rounded-t bg-primary/80" style={{ height: `${(n / maxDay) * 100}%` }} />
                      <span className="text-[10px] text-muted-foreground truncate">{day.slice(5)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          <h3 className="text-lg font-semibold">Visitors</h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <RankList title="Top pages" rows={stats.pages} total={views.length} />
            <RankList title="Landing pages" rows={stats.landing} total={stats.visits} />
            <RankList title="Traffic channels" rows={stats.channels} total={stats.visits} />
            <RankList title="Referring sites" rows={stats.referrers} total={stats.visits} />
            <RankList title="Languages" rows={stats.languages} total={stats.visits} />
            <RankList title="Devices" rows={stats.devices} total={stats.visits} />
          </div>
          <h3 className="text-lg font-semibold">Leads</h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <RankList title="Lead channels" rows={stats.leadChannels} total={leads.length} />
            <RankList title="Lead forms" rows={stats.leadForms} total={leads.length} />
            <RankList title="Pages that generated leads" rows={stats.leadPages} total={leads.length} />
            <RankList title="Lead intent" rows={stats.leadIntent} total={leads.length} />
          </div>
        </>
      )}
    </div>
  );
};

export default AdminVisitorsTab;
