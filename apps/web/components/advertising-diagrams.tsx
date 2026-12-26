import { ArrowRight, ArrowUpRight, Megaphone, Monitor, Sparkles } from "lucide-react";
import type { PlacementType } from "@/lib/types";

export function SidebarDiagram({ compact = false }: { compact?: boolean }) {
  return <div className={`advertising-diagram sidebar-diagram ${compact ? "diagram-compact" : ""}`} aria-label="Illustration: four Sidebar cards on each side of a desktop page" role="img">
    <div className="diagram-browser"><span /><span /><span /><i>orindle.com</i></div>
    <div className="diagram-page"><div className="diagram-rails">{Array.from({ length: 4 }, (_, index) => <div className="diagram-slot" key={index}><Megaphone size={13} aria-hidden="true" /><span>0{index + 1}</span></div>)}</div><div className="diagram-main"><div className="diagram-heading"><span /><span /></div><div className="diagram-lines"><i /><i /><i /></div><div className="diagram-board"><span /><span /><span /><span /></div><div className="diagram-lines short"><i /><i /></div></div><div className="diagram-rails">{Array.from({ length: 4 }, (_, index) => <div className="diagram-slot" key={index}><Megaphone size={13} aria-hidden="true" /><span>0{index + 5}</span></div>)}</div></div>
    <div className="diagram-caption"><Monitor size={15} aria-hidden="true" /><span>4 left + 4 right <b>·</b> sticky on desktop</span></div>
  </div>;
}

export function SpotlightDiagram({ compact = false, active = -1 }: { compact?: boolean; active?: number }) {
  return <div className={`advertising-diagram spotlight-diagram ${compact ? "diagram-compact" : ""}`} aria-label="Illustration: three Spotlight banners immediately after the top three homepage launches" role="img">
    <div className="diagram-browser"><span /><span /><span /><i>orindle.com</i></div>
    <div className="spotlight-diagram-board"><div className="diagram-heading"><span /><span /></div>{Array.from({ length: 3 }, (_, index) => <div className="diagram-launch" key={index}><b>0{index + 1}</b><i /><span /></div>)}{Array.from({ length: 3 }, (_, index) => <div className={`diagram-spotlight ${active === index ? "diagram-active" : ""}`} key={index}><Sparkles size={14} aria-hidden="true" /><span>Spotlight 0{index + 1}</span><ArrowUpRight size={13} aria-hidden="true" /></div>)}</div>
    <div className="diagram-caption"><Sparkles size={15} aria-hidden="true" /><span>3 horizontal banners <b>·</b> homepage only</span></div>
  </div>;
}

export function PlacementDiagram({ type, compact = false }: { type: PlacementType; compact?: boolean }) {
  return type === "sidebar" ? <SidebarDiagram compact={compact} /> : <SpotlightDiagram compact={compact} />;
}

export function DiagramLegend({ type }: { type: PlacementType }) {
  return <p className="advertising-diagram-note"><ArrowRight size={15} aria-hidden="true" />{type === "sidebar" ? "Diagram only. A single sponsored ticker replaces the rails on mobile." : "Diagram only. The three positions are not three guaranteed campaigns."}</p>;
}
