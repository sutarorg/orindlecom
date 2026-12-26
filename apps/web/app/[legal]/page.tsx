import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public-shell";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageIntro, PolicyLinks, PolicyParagraph, SupportCallout, SupportLinks, SupportToc } from "@/components/supporting-ui";
import { policies } from "@/content/legal";
import { absoluteUrl } from "@/lib/paths";

export const dynamicParams = false;

export function generateStaticParams() { return Object.keys(policies).map(legal => ({ legal })); }

export async function generateMetadata({ params }: { params: Promise<{ legal: string }> }): Promise<Metadata> { const { legal } = await params; const page = policies[legal]; return { title: page?.title ?? "Page not found", description: page?.intro, alternates: page ? { canonical: absoluteUrl(`/${legal}`) } : undefined }; }

export default async function LegalPage({ params }: { params: Promise<{ legal: string }> }) { const { legal } = await params; const page = policies[legal]; if (!page) notFound(); return <PublicShell><article className="inner-page support-page policy-page"><Breadcrumbs items={[{ label: page.title }]} /><PageIntro eyebrow="CLEAR AND SIMPLE" title={page.title} description={page.intro}/><PolicyLinks/><SupportToc title="In this policy" items={page.sections.map(section => ({ id: section.id, label: section.title }))}/><div className="policy-content">{page.sections.map(section => <section className="policy-section" key={section.id} id={section.id}><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <PolicyParagraph key={paragraph.slice(0,40)} text={paragraph}/>)}</section>)}</div><SupportCallout title="Have a question about this policy?" icon="shield"><p>Contact us if you would like clarification or need to make a privacy or legal request. We will explain applicable limitations rather than promise something we cannot guarantee.</p></SupportCallout><SupportLinks title="We’re here to help." description="Use the contact page for questions or requests."/></article></PublicShell>; }
