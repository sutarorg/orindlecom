import Image from "next/image";
import { CalendarDays, Sparkles } from "lucide-react";
import { SubmissionForm } from "@/components/submission-form";
import { LaunchCountdown } from "@/components/launch-countdown";
import { getLaunchWeek } from "@/lib/weeks";
import { publicService } from "@/lib/server/public";
import { withBasePath } from "@/lib/paths";

export async function Hero() {
  const week = getLaunchWeek();
  const [analytics, cycle] = await Promise.all([publicService.getAnalytics(), publicService.getLaunchCycle()]);
  const now = cycle.now;
  return <section className="hero" aria-labelledby="hero-heading">
    <div className="hero-background" aria-hidden="true">
      <Image className="hero-decoration hero-decoration-left" src={withBasePath("/images/hero-left.webp")} alt="" width={240} height={320} priority unoptimized sizes="(max-width: 767px) 85px, (max-width: 1399px) 120px, 180px" />
      <Image className="hero-decoration hero-decoration-right" src={withBasePath("/images/hero-right.webp")} alt="" width={240} height={320} priority unoptimized sizes="(max-width: 767px) 85px, (max-width: 1399px) 120px, 180px" />
    </div>
    <div className="launch-cycle"><CalendarDays size={15} aria-hidden="true" /><span>Launch week {week.number}</span><span className="cycle-dot">•</span>{cycle.boundary ? <LaunchCountdown boundary={cycle.boundary} now={now} /> : <span>UTC weekly launches</span>}</div>
    <h1 id="hero-heading">Launch your SaaS.<br />Get discovered<span className="hero-period">.</span></h1>
    <p className="hero-subtitle">You built something good. Let’s get it discovered.</p>
    <SubmissionForm />
    <div className="platform-stats"><p>The last 30 days on <strong>ORINDLE</strong><Sparkles size={13} aria-hidden="true" /></p><dl>
      <div><dt>Visitors</dt><dd data-testid="visitors">{analytics.visitors.toLocaleString("en-US")}</dd></div>
      <div><dt>Page views</dt><dd data-testid="page-views">{analytics.pageViews.toLocaleString("en-US")}</dd></div>
      <div><dt>Visits sent to products</dt><dd data-testid="visits-sent">{analytics.visitsSent.toLocaleString("en-US")}</dd></div>
    </dl></div>
  </section>;
}
