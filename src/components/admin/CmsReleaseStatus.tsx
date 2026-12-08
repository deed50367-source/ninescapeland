import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { RefreshCw, ExternalLink, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
const labels = { queued: 'Waiting for release', running: 'Releasing and verifying', live: 'Live release verified', failed: 'Release failed' };
export function CmsReleaseStatus() {
 const [retrying,setRetrying] = useState<string|null>(null);
 const {data:events=[],isLoading,isError,refetch}=useQuery({queryKey:['cms-release-status'],queryFn:async()=>{
  const {data,error}=await supabase.from('cms_release_events').select('id,entity,paths,status,error,created_at,finished_at').order('created_at',{ascending:false}).limit(20);
  if(error) throw error; return data;
 },refetchInterval:15000});
 const retry = async(id:string)=>{setRetrying(id);try{const {data,error}=await supabase.functions.invoke('cms-release',{body:{action:'retry',event_id:id}});if(error)throw error;await refetch();toast.success(data?.status==='waiting_for_workflow_sync'?'Waiting for release sync':'Release resubmitted');}catch{toast.error('Release retry failed. Please try again later');}finally{setRetrying(null);}};
 return <section className="mb-6 border-b border-border pb-5" aria-label="Live site release status">
  <div className="flex items-center justify-between gap-3"><h2 className="text-base font-semibold">Live site release status</h2><Button variant="ghost" size="icon" title="Refresh release status" aria-label="Refresh release status" onClick={()=>void refetch()}><RefreshCw className="h-4 w-4"/></Button></div>
  {isLoading?<Loader2 className="mt-3 h-4 w-4 animate-spin"/>:isError?<p className="mt-2 text-sm text-destructive">Unable to load release status</p>:events.length===0?<p className="mt-2 text-sm text-muted-foreground">No pending content releases</p>:<ul className="mt-3 space-y-2">{events.slice(0,5).map(event=><li key={event.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
   <div className="min-w-0 flex-1"><span className="font-medium">{labels[event.status as keyof typeof labels]??event.status}</span><span className="ms-3 break-all text-muted-foreground">{event.paths[0]}</span>{event.error&&<p className="text-destructive">Release not finished. Refresh the status or retry.</p>}</div>
   {event.status==='live'&&<Button variant="ghost" size="icon" asChild title="Open live page"><a href={`https://indoorplaygroundsolution.com${event.paths[0]}`} target="_blank" rel="noopener noreferrer" aria-label="Open live page"><ExternalLink className="h-4 w-4"/></a></Button>}
   {(event.status==='failed'||event.status==='queued')&&<Button variant="outline" size="sm" disabled={retrying===event.id} onClick={()=>void retry(event.id)}><RefreshCw className="me-1 h-3 w-3"/>Retry release</Button>}
  </li>)}</ul>}
 </section>;
}
