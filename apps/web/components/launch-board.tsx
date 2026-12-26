import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart, Lightbulb, Rocket, Sparkles } from "lucide-react";
import type { Product } from "@/lib/types";
import { getLaunchWeek, getRecentWeeks } from "@/lib/weeks";
import { publicService } from "@/lib/server/public";
import { ProductRow } from "@/components/product-row";
import { WeekSelector } from "@/components/week-selector";
import { SpotlightRotation } from "@/components/spotlight-rotation";

const emptyRows = [
  { icon: Rocket, title: "Be the first to launch this week", copy: "No products published yet. Yours could start the board." },
  { icon: Lightbulb, title: "Good ideas deserve a place to land", copy: "A simple, friendly home for independent products." },
  { icon: Heart, title: "Found by people, not paid rankings", copy: "Real community votes decide what rises to the top." },
];

export async function LaunchBoard({ products = [], weekId, homepage = false }: { products?: Product[]; weekId?: string; homepage?: boolean }) {
  const weeks = getRecentWeeks();
  const selected = weeks.find((week) => week.id === weekId) ?? getLaunchWeek();
  const campaigns = homepage ? await publicService.getCampaigns("spotlight") : [];
  return <section className="launch-board-section" aria-labelledby="launch-board-heading">
    <div className="section-heading"><h2 id="launch-board-heading">{homepage ? (selected.id === getLaunchWeek().id ? "This week's launches" : `Launches · ${selected.label}`) : "The launch board"}<span className="heading-dot">.</span></h2><div className="section-heading-actions"><WeekSelector weeks={weeks} selected={selected.id} count={products.length} basePath={homepage ? "/" : "/launches"} />{homepage && <Link className="button button-outline button-sm" href="/launches">View all<ArrowRight size={14} /></Link>}</div></div>
    <div className="launch-board"><ol className="launch-list" aria-label="Weekly product rankings">
      {Array.from({ length: 3 }, (_, index) => products[index] ? <ProductRow key={products[index].id} product={products[index]} rank={index + 1} highlighted /> : <li className="launch-row top-three empty-rank" data-rank={index + 1} data-empty="true" key={`empty-${index}`}><span className="rank-number">{index + 1}</span><div className="empty-rank-icon">{index === 0 ? <Rocket size={23} /> : index === 1 ? <Lightbulb size={23} /> : <Heart size={23} />}</div><div className="product-copy"><h3>{emptyRows[index].title}</h3><p>{emptyRows[index].copy}</p>{index === 0 && <Link href="/#submit" className="inline-link">Launch for free<ArrowUpRight size={12} /></Link>}</div>{index === 0 && <span className="empty-badge">A fresh start</span>}</li>)}
      {homepage && <SpotlightRotation campaigns={campaigns} />}
      {products.slice(3).map((product, index) => <ProductRow key={product.id} product={product} rank={index + 4} />)}
      {products.length === 0 && <li className="board-empty"><div className="board-empty-symbol"><Sparkles size={27} strokeWidth={1.6} /></div><div><h3>The next great product could be yours.</h3><p>Launch for free and give your idea a place to be found.</p></div><Link className="button button-outline button-sm" href="/#submit">Submit a product<ArrowUpRight size={14} /></Link></li>}
    </ol></div>
    <div className="board-footnote"><span><span className="live-dot" />Ranked by the community. Never by ad spend.</span><span>New week, fresh possibilities.</span></div>
  </section>;
}
