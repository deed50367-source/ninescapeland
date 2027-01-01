import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const groupTones = {
  plain: "play-group-plain",
  cream: "play-group-cream",
  mint: "play-group-mint",
  peach: "play-group-peach",
};

/** Visual grouping only: existing content and hash targets retain their owners. */
export function HomeContentGroup({ children, name, tone, scallop = false }: {
  children: ReactNode;
  name: string;
  tone: "plain" | "cream" | "mint" | "peach";
  scallop?: boolean;
}) {
  return <div data-home-group={name} data-testid={`home-group-${name}`} className={`play-group ${groupTones[tone]}${scallop ? " play-group-scallop" : ""}`}>
    {children}
  </div>;
}

/** Closed content remains mounted; expanding never fetches or recreates its copy. */
export function HomeDisclosure({ title, value, children }: { title: string; value: string; children: ReactNode }) {
  return <Accordion type="single" collapsible className="play-disclosure container-wide">
    <AccordionItem value={value} className="play-disclosure-item">
      <AccordionTrigger className="play-disclosure-trigger">{title}</AccordionTrigger>
      <AccordionContent forceMount data-home-content="" className="play-disclosure-body" data-testid={`home-detail-${value}`}>
        {children}
      </AccordionContent>
    </AccordionItem>
  </Accordion>;
}
