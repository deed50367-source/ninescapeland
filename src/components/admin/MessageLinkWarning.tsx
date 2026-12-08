import { ShieldAlert } from 'lucide-react';
import { blockedLinkHosts } from '../../../supabase/functions/_shared/link-safety';

export function MessageLinkWarning({ content }: { content: string }) {
  const blocked = blockedLinkHosts(content);
  const hasLink = blocked.length > 0 || /(?:https?:\/\/|www\.)\S+/i.test(content);
  if (!hasLink) return null;
  return (
    <div role="note" className={`my-2 flex items-start gap-2 rounded-md border p-3 text-sm leading-relaxed ${blocked.length ? 'border-destructive/40 bg-destructive/10 text-destructive' : 'border-border bg-background text-muted-foreground'}`}>
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{blocked.length
        ? 'Known high-risk domain: drshare.online. Do not open, download files or enter credentials. Review this lead before replying.'
        : 'Unverified external link. Confirm the sender before opening links or downloading files.'}</span>
    </div>
  );
}