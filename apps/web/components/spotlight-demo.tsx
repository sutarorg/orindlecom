"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { SpotlightDiagram } from "@/components/advertising-diagrams";
import { useRotation } from "@/hooks/use-rotation";

export function SpotlightDemo() {
  const [enabled, setEnabled] = useState(true);
  const { tick, paused, toggle, next, previous, focusProps } = useRotation(enabled, false);
  const active = ((tick % 3) + 3) % 3;
  return <div className="advertising-demo" {...focusProps}><SpotlightDiagram active={active} /><div className="advertising-demo-controls"><span>Diagram position {active + 1} of 3 <b>·</b> no live campaigns</span><div><button type="button" className="icon-button" aria-label="Previous Spotlight diagram position" onClick={() => { setEnabled(false); previous(); }}><ChevronLeft size={17} /></button><button type="button" className="icon-button" aria-label={paused ? "Play Spotlight diagram" : "Pause Spotlight diagram"} onClick={() => { setEnabled(true); toggle(); }} aria-pressed={paused}>{paused ? <Play size={15} /> : <Pause size={15} />}</button><button type="button" className="icon-button" aria-label="Next Spotlight diagram position" onClick={() => { setEnabled(false); next(); }}><ChevronRight size={17} /></button></div></div></div>;
}
