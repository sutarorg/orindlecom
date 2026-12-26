import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { SITE } from "@/lib/config";
import { FounderAvatar } from "@/components/founder-avatar";
import { WavingHand } from "@/components/waving-hand";

export function FounderIntro() {
  return <section className="founder-intro" aria-labelledby="founder-heading"><FounderAvatar decorative /><div><div className="founder-eyebrow">A NOTE FROM THE FOUNDER</div><h2 id="founder-heading">Hey, I&apos;m Tejas <WavingHand/></h2><p>I&apos;m building ORINDLE for independent makers who want to share what they&apos;ve made. A simple place to discover useful products, support each other, and find your next favorite.</p><p>Have an idea, a question, or something you&apos;ve built? I&apos;d love to hear from you.</p><div className="founder-actions"><a className="button button-primary button-sm" href={`mailto:${SITE.email}`}><Mail size={15} />Say hello<ArrowUpRight size={14} /></a><Link href="/founders/tejas" className="text-link">Meet the founder<ArrowUpRight size={14} /></Link></div></div></section>;
}
