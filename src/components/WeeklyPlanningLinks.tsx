import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { b21InboundLinks } from "@/config/weeklyAggregationB21Registry";
import { b20InboundLinks } from "@/config/weeklyAggregationB20Registry";
import { b19InboundLinks } from "@/config/weeklyAggregationB19Registry";
import { b18InboundLinks } from "@/config/weeklyAggregationB18Registry";
import { b15InboundLinks } from "@/config/weeklyAggregationB15Registry";
import { b16InboundLinks } from "@/config/weeklyAggregationB16Registry";
import { b17InboundLinks } from "@/config/weeklyAggregationB17Registry";
import { b14InboundLinks } from "@/config/weeklyAggregationB14Registry";
import { b13InboundLinks, b13Language, b13Path } from "@/config/weeklyAggregationB13Registry";
import { Button } from "@/components/ui/button";
import { WeeklyBlogLinks } from "@/components/WeeklyBlogLinks";

const headings = { en: "Detailed Planning Guides", ar: "أدلة التخطيط التفصيلية", de: "Detaillierte Planungsleitfäden", es: "Guías de planificación detalladas", pt: "Guias de planejamento detalhados", fr: "Guides de planification détaillés" };

export function WeeklyPlanningLinks({ slug }: { slug: string }) {
  const { pathname } = useLocation();
  const language = b13Language(pathname);
  const candidates = [...b21InboundLinks(slug, pathname), ...b20InboundLinks(slug, pathname), ...b19InboundLinks(slug, pathname), ...b18InboundLinks(slug, pathname), ...b17InboundLinks(slug, pathname), ...b16InboundLinks(slug, pathname), ...b15InboundLinks(slug, pathname), ...b14InboundLinks(slug).map(item => ({ slug: item.slug, label: item.labels[language] })), ...b13InboundLinks(slug).filter(item => item.slug !== "private-indoor-playground-party-room-design").map(item => ({ slug: item.slug, label: item.labels[language] }))];
  const links = candidates.filter((item, index) => candidates.findIndex(other => other.slug === item.slug) === index);
  if (!links.length) return <WeeklyBlogLinks slug={slug} />;
  return <><section className="border-y border-border bg-muted/30 py-10">
    <div className="container-wide">
      <h2 className="font-heading text-2xl font-bold">{headings[language]}</h2>
      <div className="mt-5 flex flex-wrap gap-3">
        {links.map(link => <Button variant="outline" asChild key={link.slug} className="h-auto whitespace-normal text-start">
          <Link to={b13Path(link.slug, language)}>{link.label}<ArrowUpRight className="ms-2 h-4 w-4 shrink-0" /></Link>
        </Button>)}
      </div>
    </div>
  </section><WeeklyBlogLinks slug={slug} /></>;
}