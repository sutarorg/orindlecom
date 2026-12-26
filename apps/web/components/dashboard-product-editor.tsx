"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FilePenLine,
  ImagePlus,
  LoaderCircle,
  Package,
  Rocket,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DashboardBreadcrumb,
  DashboardCard,
  DashboardField,
  DashboardNotice,
  DashboardPageHeading,
  DashboardTabs,
} from "@/components/dashboard-ui";
import { useDashboardFeedback } from "@/components/dashboard-feedback";
import { categories } from "@/lib/config";
import {
  dashboardChangelogSchema,
  dashboardErrors,
  dashboardProductSchema,
  emptyDashboardProduct,
} from "@/lib/dashboard";
import type { DashboardErrors, DashboardProductForm } from "@/lib/dashboard";
import { dashboardService } from "@/lib/dashboard-service";
import { api, uploadMedia } from "@/lib/api-client";

const tabs = [
  { id: "basics", label: "Basics" },
  { id: "description", label: "Description & features" },
  { id: "pricing", label: "Pricing & platforms" },
  { id: "media", label: "Logo & screenshots" },
  { id: "social", label: "Social links" },
  { id: "seo", label: "SEO metadata" },
  { id: "changelog", label: "Changelog" },
];
const fieldTabs: Record<string, string> = {
  name: "basics",
  tagline: "basics",
  url: "basics",
  category: "basics",
  tags: "basics",
  description: "description",
  features: "description",
  pricing: "pricing",
  pricingDetails: "pricing",
  platforms: "pricing",
  logoUrl: "media",
  screenshots: "media",
  x: "social",
  linkedin: "social",
  github: "social",
  seoTitle: "seo",
  seoDescription: "seo",
  changelogTitle: "changelog",
  changelogBody: "changelog",
};

export function DashboardProductEditor({
  id,
  initial,
  available,
}: {
  id: string;
  initial: DashboardProductForm | null;
  available: boolean;
}) {
  const isNew = id === "new";
  const [values, setValues] = useState<DashboardProductForm>(
    initial ?? emptyDashboardProduct,
  );
  const [tab, setTab] = useState("basics");
  const [errors, setErrors] = useState<DashboardErrors>({});
  const [pending, setPending] = useState(false);
  const [ai,setAi]=useState<{status:string;message?:string;suggestions?:{name:string;tagline:string;description:string;category:string;features:string[];tags:string[];pricing:string;platforms:string[];refusal?:string|null};sources?:string[];assets?:{id:string;type:string;url:string}[]}|null>(null);
  const [jobId,setJobId]=useState<string|null>(null);
  const queued=useRef<string|null>(null);
  useEffect(() => { if (!isNew || initial) return; const params=new URLSearchParams(window.location.search); const url=params.get("url"),job=params.get("job"); if(job){const timer=setTimeout(()=>{setJobId(job);if(url)setValues(old=>({...old,url}));},0);return ()=>clearTimeout(timer);} if(url){const timer=setTimeout(()=>setValues(old=>({...old,url})),0);if(available && queued.current!==url){queued.current=url;void api<{id:string}>("/ai",{body:{url}}).then(result=>{if(!result.ok){setAi({status:"unavailable",message:result.message});return;}setJobId(result.data.id);const current=new URL(window.location.href);current.searchParams.set("job",result.data.id);window.history.replaceState(null,"",current.toString());});}return ()=>clearTimeout(timer);} }, [available,isNew,initial]);
  useEffect(()=>{if(!available||!isNew||!jobId)return;let active=true;const poll=async()=>{const r=await api<{job:{status:string;failure_code?:string};result?:{structured_content:{name:string;tagline:string;description:string;category:string;features:string[];tags:string[];pricing:string;platforms:string[];refusal?:string|null}};sources?:{url:string}[];assets?:{id:string;type:string;url:string}[]}>(`/ai/${jobId}`);if(!active)return;if(!r.ok){setAi({status:"unavailable",message:r.message});clearInterval(timer);return;}const status=r.data.job.status;setAi({status,message:r.data.result?.structured_content.refusal??(status==="failed"?`Crawler failed (${r.data.job.failure_code??"unknown"}). You can enter details manually.`:undefined),suggestions:r.data.result?.structured_content,sources:r.data.sources?.map(s=>s.url),assets:r.data.assets});if(["completed","partial","failed","cancelled"].includes(status))clearInterval(timer);};const timer=setInterval(()=>void poll(),3000);void poll();return()=>{active=false;clearInterval(timer);};},[available,isNew,jobId]);
  const lock = useRef(false);
  const objectUrls = useRef<string[]>([]);
  const notify = useDashboardFeedback();
  useEffect(() => {
    function readHash() {
      const value = window.location.hash.slice(1);
      if (tabs.some((tab) => tab.id === value)) setTab(value);
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);
  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );
  function update<K extends keyof DashboardProductForm>(
    key: K,
    value: DashboardProductForm[K],
  ) {
    setValues((old) => ({ ...old, [key]: value }));
    if (errors[key]) setErrors((old) => ({ ...old, [key]: undefined }));
  }
  function focusErrors(found: DashboardErrors) {
    const first = Object.keys(found)[0];
    if (first) {
      setTab(fieldTabs[first] ?? "basics");
      window.setTimeout(
        () => document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(),
        0,
      );
    }
  }
  async function file(key: "logoUrl" | "screenshots", files: FileList | null) {
    if (!files?.length) return;
    if (key === "screenshots" && values.screenshots.length + files.length > 8) {
      notify({
        message: "You can preview up to 8 screenshots.",
        tone: "error",
      });
      return;
    }
    const accepted = [...files].filter(
      (item) =>
        ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(
          item.type,
        ) && item.size <= 5 * 1024 * 1024,
    );
    if (accepted.length !== files.length) {
      notify({
        message: "Choose PNG, JPG, WebP or GIF images up to 5 MB each.",
        tone: "error",
      });
      return;
    }
    if(available){const uploaded:string[]=[];for(const item of accepted){const result=await uploadMedia(item,key==="logoUrl"?"logo":"screenshot");if(!result.ok){notify({message:result.message,tone:"error"});return;}uploaded.push(result.data.url);}if(key==="logoUrl")update(key,uploaded[0]);else update(key,[...values.screenshots,...uploaded]);return;}
    const urls = accepted.map((item) => {
      const url = URL.createObjectURL(item);
      objectUrls.current.push(url);
      return url;
    });
    if (key === "logoUrl") update(key, urls[0]);
    else update(key, [...values.screenshots, ...urls]);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const parsed = dashboardProductSchema.safeParse(values);
    if (!parsed.success) {
      const found = dashboardErrors(parsed.error);
      setErrors(found);
      focusErrors(found);
      return;
    }
    lock.current = true;
    setPending(true);
    try {
      const result = await dashboardService.saveProduct(
        isNew ? null : id,
        parsed.data,
      );
      if (!result.ok) {
        notify({
          message: result.message,
          tone: result.code === "unavailable" ? "info" : "error",
        });
        if (result.errors) {
          setErrors(result.errors);
          focusErrors(result.errors);
        }
      } else
        notify({
          message: isNew ? "Product published." : "Product changes saved.",
          tone: "success",
        });
    } catch {
      notify({
        message: "We couldn’t complete that request. Your form has been kept.",
        tone: "error",
      });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  async function publishUpdate() {
    if (lock.current) return;
    const parsed = dashboardChangelogSchema.safeParse({
      title: values.changelogTitle,
      body: values.changelogBody,
    });
    if (!parsed.success) {
      const found = dashboardErrors(parsed.error);
      setErrors({ changelogTitle: found.title, changelogBody: found.body });
      window.setTimeout(
        () =>
          document
            .querySelector<HTMLElement>(
              `[name="${found.title ? "changelogTitle" : "changelogBody"}"]`,
            )
            ?.focus(),
        0,
      );
      return;
    }
    lock.current = true;
    setPending(true);
    try {
      const result = await dashboardService.publishUpdate(
        id,
        parsed.data.title,
        parsed.data.body,
      );
      if (!result.ok) notify({ message: result.message });
      else notify({ message: "Product update published.", tone: "success" });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  const category = categories.find((item) => item.slug === values.category);
  return (
    <>
      <DashboardBreadcrumb
        items={[
          { label: "My products", href: "/dashboard/products" },
          { label: isNew ? "Launch a product" : "Product editor" },
        ]}
      />
      <DashboardPageHeading
        eyebrow={isNew ? "MAKE IT DISCOVERABLE" : "YOUR WORK"}
        title={isNew ? "Launch a product" : "Edit your product"}
        description={
          isNew
            ? "Tell people what you made. Product submission is free."
            : "Update what people see on your public product page."
        }
        actions={
          <Link href="/dashboard/products" className="button button-outline">
            <ArrowLeft size={16} aria-hidden="true" />
            My products
          </Link>
        }
      />
      <DashboardNotice>
        <strong>
          {available
            ? "Changes are checked before publishing."
            : "Frontend preview"}
        </strong>
        <p>
          {available
            ? "Valid products publish immediately after server validation. No human approval queue."
            : "You can explore and edit this form. Nothing is published, saved or uploaded until the backend is connected."}
        </p>
      </DashboardNotice>
      {ai && <DashboardNotice><strong>{ai.status==="completed"?"AI suggestions are ready.":ai.status==="failed"||ai.status==="unavailable"?"Crawler could not complete.":ai.status==="partial"?"Crawler completed with a limitation.":"Website crawl is processing."}</strong><p>{ai.message??"You can enter details manually at any time. Suggestions never publish automatically."}</p>{ai.suggestions && !ai.suggestions.refusal && (ai.suggestions.name||ai.suggestions.description) && <Button type="button" variant="outline" onClick={()=>{const s=ai.suggestions!;setValues(old=>({...old,name:old.name||s.name,tagline:old.tagline||s.tagline,description:old.description||s.description,category:old.category||(categories.some(c=>c.slug===s.category)?s.category:""),features:old.features||s.features.join("\n"),tags:old.tags||s.tags.join(", "),platforms:old.platforms||s.platforms.join(", "),pricing:old.pricing==="free"&&["free","freemium","paid","open-source"].includes(s.pricing)?s.pricing as DashboardProductForm["pricing"]:old.pricing}));}}>Apply suggestions</Button>}{ai.sources?.length ? <details><summary>Sources and captures</summary><ul>{ai.sources.map(source=><li key={source}>{source}</li>)}</ul>{ai.assets?.map(asset=><div key={asset.id}><span>{asset.type} capture</span><Image src={asset.url} alt={`${asset.type} website capture`} width={160} height={90} unoptimized/><Button type="button" variant="outline" onClick={async()=>{if(!jobId)return;const r=await api<{url:string}>(`/ai/${jobId}/assets/${asset.id}/attach`,{body:{}});if(!r.ok){notify({message:r.message,tone:"error"});return;}if(asset.type==="logo")update("logoUrl",r.data.url);else if(asset.type==="desktop"||asset.type==="mobile")update("screenshots",[...values.screenshots,r.data.url].slice(0,8));}}>Use capture</Button></div>)}</details>:null}</DashboardNotice>}
      <div className="dashboard-editor-grid">
        <form
          className="dashboard-card dashboard-editor-form"
          onSubmit={submit}
          noValidate
        >
          <DashboardTabs
            tabs={tabs}
            active={tab}
            onChange={setTab}
            label="Product editor sections"
            panelId="product-editor-panel"
            idPrefix="product-tab"
          />
          <div
            id="product-editor-panel"
            role="tabpanel"
            aria-labelledby={`product-tab-${tab}`}
            className="dashboard-tab-panel"
          >
            {tab === "basics" && (
              <>
                <h2>Basics</h2>
                <p>The essentials people need to understand your product.</p>
                <div className="dashboard-form-grid">
                  <DashboardField label="Product name" error={errors.name}>
                    <input
                      name="name"
                      value={values.name}
                      onChange={(event) => update("name", event.target.value)}
                      placeholder="What is it called?"
                      maxLength={80}
                      aria-invalid={!!errors.name}
                    />
                  </DashboardField>
                  <DashboardField label="Website URL" error={errors.url}>
                    <input
                      name="url"
                      value={values.url}
                      onChange={(event) => update("url", event.target.value)}
                      placeholder="https://your-product.com"
                      type="url"
                      aria-invalid={!!errors.url}
                    />
                  </DashboardField>
                  <DashboardField label="Tagline" error={errors.tagline}>
                    <input
                      name="tagline"
                      value={values.tagline}
                      onChange={(event) =>
                        update("tagline", event.target.value)
                      }
                      placeholder="Describe it in one useful sentence"
                      maxLength={120}
                      aria-invalid={!!errors.tagline}
                    />
                  </DashboardField>
                  <DashboardField label="Category" error={errors.category}>
                    <select
                      name="category"
                      value={values.category}
                      onChange={(event) =>
                        update("category", event.target.value)
                      }
                      aria-invalid={!!errors.category}
                    >
                      <option value="">Choose a category</option>
                      {categories.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </DashboardField>
                  <DashboardField
                    label="Tags"
                    optional
                    hint="Separate tags with commas."
                    error={errors.tags}
                  >
                    <input
                      name="tags"
                      value={values.tags}
                      onChange={(event) => update("tags", event.target.value)}
                      placeholder="e.g. automation, collaboration"
                    />
                  </DashboardField>
                </div>
              </>
            )}
            {tab === "description" && (
              <>
                <h2>Description &amp; features</h2>
                <p>Explain what it does and who it helps.</p>
                <DashboardField
                  label="Description"
                  optional
                  error={errors.description}
                >
                  <textarea
                    name="description"
                    value={values.description}
                    onChange={(event) =>
                      update("description", event.target.value)
                    }
                    rows={6}
                    maxLength={3000}
                    placeholder="Tell people what makes it useful."
                  />
                </DashboardField>
                <DashboardField
                  label="Features"
                  optional
                  hint="One feature per line."
                  error={errors.features}
                >
                  <textarea
                    name="features"
                    value={values.features}
                    onChange={(event) => update("features", event.target.value)}
                    rows={4}
                    maxLength={2000}
                  />
                </DashboardField>
              </>
            )}
            {tab === "pricing" && (
              <>
                <h2>Pricing &amp; platforms</h2>
                <p>Be clear about cost and where people can use it.</p>
                <div className="dashboard-form-grid">
                  <DashboardField label="Pricing">
                    <select
                      name="pricing"
                      value={values.pricing}
                      onChange={(event) =>
                        update(
                          "pricing",
                          event.target.value as DashboardProductForm["pricing"],
                        )
                      }
                    >
                      <option value="free">Free</option>
                      <option value="freemium">Freemium</option>
                      <option value="paid">Paid</option>
                      <option value="open-source">Open source</option>
                    </select>
                  </DashboardField>
                  <DashboardField
                    label="Platforms"
                    optional
                    hint="Separate platforms with commas."
                  >
                    <input
                      name="platforms"
                      value={values.platforms}
                      onChange={(event) =>
                        update("platforms", event.target.value)
                      }
                      placeholder="Web, iOS, Android, desktop…"
                    />
                  </DashboardField>
                  <DashboardField label="Pricing details" optional>
                    <input
                      name="pricingDetails"
                      value={values.pricingDetails}
                      onChange={(event) =>
                        update("pricingDetails", event.target.value)
                      }
                      placeholder="Explain any plans or limits"
                    />
                  </DashboardField>
                </div>
              </>
            )}
            {tab === "media" && (
              <>
                <h2>Logo &amp; screenshots</h2>
                <p>Show what people will actually use.</p>
                <DashboardField
                  label="Product logo"
                  optional
                  hint="PNG, JPG, WebP or GIF; up to 5 MB. Preview only until storage is connected."
                >
                  <input
                    name="logoUrl"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={(event) => file("logoUrl", event.target.files)}
                  />
                </DashboardField>
                {values.logoUrl && (
                  <div className="dashboard-upload-preview">
                    <Image
                      src={values.logoUrl}
                      alt="Product logo preview"
                      width={72}
                      height={72}
                      unoptimized
                    />
                    <button
                      type="button"
                      aria-label="Remove logo preview"
                      onClick={() => update("logoUrl", "")}
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>
                )}
                <DashboardField
                  label="Screenshots"
                  optional
                  hint="Up to 8 images; each up to 5 MB. Preview only."
                >
                  <input
                    name="screenshots"
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={(event) =>
                      file("screenshots", event.target.files)
                    }
                  />
                </DashboardField>
                {values.screenshots.length > 0 && (
                  <div className="dashboard-upload-grid">
                    {values.screenshots.map((url, index) => (
                      <div key={url}>
                        <Image
                          src={url}
                          alt={`Screenshot ${index + 1} preview`}
                          width={180}
                          height={110}
                          unoptimized
                        />
                        <button
                          type="button"
                          aria-label={`Remove screenshot ${index + 1}`}
                          onClick={() =>
                            update(
                              "screenshots",
                              values.screenshots.filter((item) => item !== url),
                            )
                          }
                        >
                          <X size={17} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
            {tab === "social" && (
              <>
                <h2>Social links</h2>
                <p>Optional links that belong to the product.</p>
                {(
                  [
                    ["x", "X"],
                    ["linkedin", "LinkedIn"],
                    ["github", "GitHub"],
                  ] as const
                ).map(([key, label]) => (
                  <DashboardField
                    key={key}
                    label={label}
                    optional
                    error={errors[key]}
                  >
                    <input
                      name={key}
                      value={values[key]}
                      onChange={(event) => update(key, event.target.value)}
                      placeholder="https://"
                      type="url"
                      aria-invalid={!!errors[key]}
                    />
                  </DashboardField>
                ))}
              </>
            )}
            {tab === "seo" && (
              <>
                <h2>SEO metadata</h2>
                <p>
                  Useful titles and descriptions help people understand what
                  they’ll find.
                </p>
                <DashboardField
                  label="SEO title"
                  optional
                  hint="Up to 60 characters."
                  error={errors.seoTitle}
                >
                  <input
                    name="seoTitle"
                    value={values.seoTitle}
                    onChange={(event) => update("seoTitle", event.target.value)}
                    maxLength={60}
                  />
                </DashboardField>
                <DashboardField
                  label="SEO description"
                  optional
                  hint="Up to 160 characters."
                  error={errors.seoDescription}
                >
                  <textarea
                    name="seoDescription"
                    value={values.seoDescription}
                    onChange={(event) =>
                      update("seoDescription", event.target.value)
                    }
                    rows={4}
                    maxLength={160}
                  />
                </DashboardField>
              </>
            )}
            {tab === "changelog" && (
              <>
                <h2>Product changelog</h2>
                <p>Share what’s new without repeating your launch.</p>
                <DashboardField
                  label="Update title"
                  error={errors.changelogTitle}
                >
                  <input
                    name="changelogTitle"
                    value={values.changelogTitle}
                    onChange={(event) =>
                      update("changelogTitle", event.target.value)
                    }
                    maxLength={100}
                  />
                </DashboardField>
                <DashboardField
                  label="Update details"
                  error={errors.changelogBody}
                >
                  <textarea
                    name="changelogBody"
                    value={values.changelogBody}
                    onChange={(event) =>
                      update("changelogBody", event.target.value)
                    }
                    rows={5}
                    maxLength={2000}
                  />
                </DashboardField>
                {!isNew && (
                  <Button
                    variant="outline"
                    onClick={() => void publishUpdate()}
                    disabled={pending}
                  >
                    <FilePenLine size={16} aria-hidden="true" />
                    Publish update
                  </Button>
                )}
              </>
            )}
          </div>
          <div className="dashboard-form-actions">
            <span>
              <ShieldNote />
              {isNew
                ? "Free to submit. No approval queue."
                : "Only the owner can edit this product."}
            </span>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <LoaderCircle
                  size={17}
                  className="dashboard-spin"
                  aria-hidden="true"
                />
              ) : isNew ? (
                <Rocket size={17} aria-hidden="true" />
              ) : (
                <Save size={17} aria-hidden="true" />
              )}
              {isNew ? "Publish product" : "Save changes"}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </form>
        <aside className="dashboard-editor-preview">
          <DashboardCard
            title="Live preview"
            description="Updates as you type. This is not a published product."
          >
            <div className="dashboard-product-preview">
              <span className="dashboard-preview-label">
                PRODUCT PAGE PREVIEW
              </span>
              <div className="dashboard-preview-product">
                <span className="dashboard-preview-logo">
                  {values.logoUrl ? (
                    <Image
                      src={values.logoUrl}
                      alt=""
                      width={58}
                      height={58}
                      unoptimized
                    />
                  ) : (
                    <Package size={30} strokeWidth={1.7} aria-hidden="true" />
                  )}
                </span>
                <div>
                  <h3>{values.name || "Your product name"}</h3>
                  <p>
                    {values.tagline ||
                      "Your short, useful tagline will appear here."}
                  </p>
                </div>
              </div>
              <div className="dashboard-preview-meta">
                <span>{category?.name ?? "Category"}</span>
                <span>
                  {values.pricing === "open-source"
                    ? "Open source"
                    : values.pricing.charAt(0).toUpperCase() +
                      values.pricing.slice(1)}
                </span>
              </div>
              {values.description && (
                <p className="dashboard-preview-description">
                  {values.description}
                </p>
              )}
              {values.features.trim() && (
                <ul className="dashboard-preview-features">
                  {values.features
                    .split("\n")
                    .map((feature) => feature.trim())
                    .filter(Boolean)
                    .slice(0, 6)
                    .map((feature, index) => (
                      <li key={`${feature}-${index}`}>{feature}</li>
                    ))}
                </ul>
              )}
              {values.pricingDetails && (
                <p className="dashboard-preview-description">
                  {values.pricingDetails}
                </p>
              )}
              {values.platforms && (
                <p className="dashboard-preview-description">
                  Platforms: {values.platforms}
                </p>
              )}
              {(values.x || values.linkedin || values.github) && (
                <p className="dashboard-preview-description">
                  Social:{" "}
                  {[
                    values.x && "X",
                    values.linkedin && "LinkedIn",
                    values.github && "GitHub",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              {(values.seoTitle || values.seoDescription) && (
                <div className="dashboard-preview-seo">
                  <span>SEARCH PREVIEW</span>
                  <strong>
                    {values.seoTitle || values.name || "Your product name"}
                  </strong>
                  <p>
                    {values.seoDescription ||
                      values.tagline ||
                      "Your short, useful tagline will appear here."}
                  </p>
                </div>
              )}
              {values.screenshots.length > 0 && (
                <Image
                  src={values.screenshots[0]}
                  alt="First screenshot preview"
                  width={320}
                  height={180}
                  unoptimized
                  className="dashboard-preview-image"
                />
              )}
              {(values.changelogTitle || values.changelogBody) && (
                <div className="dashboard-preview-seo">
                  <span>UPDATE PREVIEW</span>
                  <strong>
                    {values.changelogTitle || "Your update title"}
                  </strong>
                  <p>
                    {values.changelogBody ||
                      "Your update details will appear here."}
                  </p>
                </div>
              )}
              <div className="dashboard-preview-footer">
                <span>Made by you.</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </div>
            </div>
          </DashboardCard>
          <p className="dashboard-preview-note">
            <ImagePlus size={17} aria-hidden="true" />
            Logo and screenshot selections are local previews only.
          </p>
        </aside>
      </div>
    </>
  );
}

function ShieldNote() {
  return <Package size={16} aria-hidden="true" />;
}
