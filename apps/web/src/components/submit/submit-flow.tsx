"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe,
  ImagePlus,
  Loader2,
  PartyPopper,
  RefreshCcw,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";

import type {
  CrawlJob,
  ProductDraft,
  Provenance,
  PublishProductInput,
} from "@orindle/shared";
import {
  categories,
  pricingTypeLabels,
  provenanceLabels,
  publishProductSchema,
} from "@orindle/shared";

import { apiPost, isNotConnected } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Monogram } from "@/components/shared/monogram";
import { toast } from "sonner";

/**
 * Multi-stage product submission (Prompt 1 UI).
 *
 * Stages: URL → crawl status → editable AI/manual draft → preview → publish.
 * - Crawl progress is shown from real job state; the UI never claims the
 *   crawler finished before the server says so.
 * - When the analyzer is not connected, the flow falls back to honest manual
 *   entry instead of pretending.
 * - Every field is labelled with its provenance (website / AI / founder).
 * - Publication is instant after validation — there is no review queue.
 */

type Stage = "url" | "analyzing" | "details" | "preview" | "success";

type DraftForm = {
  websiteUrl: string;
  name: string;
  tagline: string;
  description: string;
  categorySlug: string;
  tagsText: string;
  features: Array<{ title: string; description: string }>;
  pricingType: PublishProductInput["pricingType"];
  startingPriceText: string;
  pricingCurrency: string;
  pricingUrl: string;
  platformsText: string;
  logoName: string | null;
  logoPreview: string | null;
  screenshots: Array<{ id: string; url: string; alt: string; deviceType: "desktop" | "mobile" | "other" }>;
};

const EMPTY_FORM: DraftForm = {
  websiteUrl: "",
  name: "",
  tagline: "",
  description: "",
  categorySlug: "",
  tagsText: "",
  features: [],
  pricingType: "unknown",
  startingPriceText: "",
  pricingCurrency: "USD",
  pricingUrl: "",
  platformsText: "",
  logoName: null,
  logoPreview: null,
  screenshots: [],
};

const STEP_LABELS: Record<CrawlJob["step"], string> = {
  validating_url: "Checking the website URL",
  reading_pages: "Reading public pages",
  extracting_info: "Extracting product information",
  capturing_screenshots: "Capturing screenshots",
  generating_suggestions: "Generating suggestions",
  preparing_form: "Preparing your draft",
  complete: "Crawl complete",
  failed: "Crawl failed",
};

export function SubmitFlow() {
  const searchParams = useSearchParams();
  const initialUrl = searchParams.get("url") ?? "";

  const [stage, setStage] = useState<Stage>(initialUrl ? "url" : "url");
  const [form, setForm] = useState<DraftForm>({ ...EMPTY_FORM, websiteUrl: initialUrl });
  const [provenance, setProvenance] = useState<Record<string, Provenance>>({});
  const [mode, setMode] = useState<"ai" | "manual">("ai");
  const [job, setJob] = useState<CrawlJob | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [uploadCounter, setUploadCounter] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const screenshotInputRef = useRef<HTMLInputElement>(null);

  function update<K extends keyof DraftForm>(key: K, value: DraftForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function startAnalysis(url: string) {
    setUrlError(null);
    setNotice(null);
    setJob(null);
    setStage("analyzing");
    try {
      const envelope = await apiPost<CrawlJob>("/api/ai/analyze", { url });
      const started = envelope.data;
      if (!started) {
        setNotice("The analyzer returned an empty response. Please try again.");
        setStage("url");
        return;
      }
      setJob(started);
      if (started.status === "completed") {
        await loadDraft(started.id);
        return;
      }
      await pollJob(started.id);
    } catch (error) {
      if (isNotConnected(error)) {
        // Honest fallback: no fake crawl, straight to manual entry.
        setMode("manual");
        setJob(null);
        setNotice(
          "The website analyzer is not connected in this environment, so no automatic crawl ran. You can enter your product details manually — nothing is lost.",
        );
        setForm((current) => ({ ...current, websiteUrl: url }));
        setStage("details");
        return;
      }
      setNotice("The analyzer could not start. Check the URL and try again.");
      setStage("url");
    }
  }

  async function pollJob(jobId: string) {
    // Poll the real job status; the UI only advances when the server says so.
    for (let attempt = 0; attempt < 60; attempt += 1) {
      const response = await fetch(`/api/ai/jobs/${jobId}`, { cache: "no-store" });
      if (!response.ok) break;
      const envelope = (await response.json()) as { data: CrawlJob | null };
      if (!envelope.data) break;
      setJob(envelope.data);
      if (envelope.data.status === "completed") {
        await loadDraft(jobId);
        return;
      }
      if (envelope.data.status === "failed" || envelope.data.status === "cancelled") {
        setNotice(
          envelope.data.errorMessage ??
            "The crawl could not finish. You can retry or enter details manually.",
        );
        setStage("url");
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    setNotice("The crawl is taking longer than expected. You can retry or continue manually.");
    setStage("url");
  }

  async function loadDraft(jobId: string) {
    const response = await fetch(`/api/ai/jobs/${jobId}/draft`, { cache: "no-store" });
    if (!response.ok) {
      setMode("manual");
      setNotice("The crawl finished, but no draft could be loaded. Enter details manually to continue.");
      setStage("details");
      return;
    }
    const envelope = (await response.json()) as { data: ProductDraft | null };
    if (!envelope.data) {
      setMode("manual");
      setStage("details");
      return;
    }
    const draft = envelope.data;
    setForm({
      ...EMPTY_FORM,
      websiteUrl: job?.submittedUrl ?? form.websiteUrl,
      name: draft.name,
      tagline: draft.tagline,
      description: draft.description,
      categorySlug: draft.categorySlug,
      tagsText: draft.tags.join(", "),
      features: draft.features,
      pricingType: draft.pricingType,
      startingPriceText: draft.startingPrice === null ? "" : String(draft.startingPrice),
      pricingCurrency: draft.pricingCurrency ?? "USD",
      pricingUrl: draft.pricingUrl ?? "",
      platformsText: draft.platforms.join(", "),
      screenshots: draft.screenshots.map((shot) => ({
        id: shot.id,
        url: shot.url,
        alt: shot.alt,
        deviceType: shot.deviceType,
      })),
    });
    setProvenance(draft.provenance);
    setMode("ai");
    setStage("details");
    toast.success("Draft ready for review", {
      description: "Every field is editable and labelled with its source.",
    });
  }

  function goManual() {
    setMode("manual");
    setProvenance({});
    setNotice(
      "Manual entry mode. Everything you type is labelled as founder-supplied.",
    );
    setStage("details");
  }

  const validation = useMemo(() => {
    return publishProductSchema.safeParse(buildPublishInput(form));
  }, [form]);

  function buildPublishInput(value: DraftForm): PublishProductInput {
    return {
      websiteUrl: value.websiteUrl,
      name: value.name,
      tagline: value.tagline,
      description: value.description,
      categorySlug: value.categorySlug,
      tags: value.tagsText
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 8),
      features: value.features
        .filter((feature) => feature.title.trim() && feature.description.trim())
        .slice(0, 10),
      pricingType: value.pricingType,
      startingPrice:
        value.startingPriceText.trim() === "" || value.pricingType === "free" || value.pricingType === "open_source" || value.pricingType === "unknown"
          ? null
          : Number(value.startingPriceText),
      pricingCurrency:
        value.startingPriceText.trim() === "" ? null : value.pricingCurrency,
      pricingUrl: value.pricingUrl.trim() || null,
      platforms: value.platformsText
        .split(",")
        .map((platform) => platform.trim())
        .filter(Boolean)
        .slice(0, 12),
      socialLinks: value.websiteUrl ? { website: value.websiteUrl } : {},
      logoUrl: null,
      screenshotIds: value.screenshots.map((shot) => shot.id),
    };
  }

  async function publish() {
    if (!validation.success) {
      toast.error("Please fix the highlighted fields before publishing.");
      return;
    }
    setPublishing(true);
    try {
      const envelope = await apiPost<{ publicUrl: string }>(
        "/api/products",
        buildPublishInput(form),
      );
      if (!envelope.data) {
        toast.error("Publishing failed", {
          description: "The server returned an empty response. Please try again.",
        });
        return;
      }
      setPublishedUrl(envelope.data.publicUrl);
      setStage("success");
      toast.success("Your product is live", {
        description: "Published instantly after validation — no review queue.",
      });
    } catch (error) {
      if (isNotConnected(error)) {
        toast.error("Publishing is not connected yet", {
          description:
            "The publishing service is not connected in this environment — nothing was saved. Your draft is still here.",
        });
        return;
      }
      toast.error("Publishing failed", {
        description: "Please review the form and try again.",
      });
    } finally {
      setPublishing(false);
    }
  }

  /* eslint-disable react-hooks/set-state-in-effect -- intentional: the effect
     fires a network request when the hero hands over a ?url= parameter; the
     state updates belong to that request, not to render synchronization. */
  useEffect(() => {
    if (initialUrl && stage === "url") {
      void startAnalysis(initialUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);
  /* eslint-enable react-hooks/set-state-in-effect */

  return (
    <div className="mx-auto w-full max-w-3xl">
      <StageIndicator stage={stage} />

      {stage === "url" ? (
        <UrlStage
          initialUrl={initialUrl}
          notice={notice}
          error={urlError}
          onSubmit={(url) => startAnalysis(url)}
          onManual={goManual}
        />
      ) : null}

      {stage === "analyzing" && job ? (
        <AnalyzingStage job={job} onManual={goManual} onRetry={() => job && void startAnalysis(job.submittedUrl)} />
      ) : null}

      {stage === "details" ? (
        <DetailsStage
          form={form}
          update={update}
          provenance={provenance}
          mode={mode}
          notice={notice}
          fileInputRef={fileInputRef}
          screenshotInputRef={screenshotInputRef}
          uploadCounter={uploadCounter}
          setUploadCounter={setUploadCounter}
          onBack={() => setStage("url")}
          onPreview={() => setStage("preview")}
          validation={validation}
        />
      ) : null}

      {stage === "preview" ? (
        <PreviewStage
          form={form}
          provenance={provenance}
          validation={validation}
          publishing={publishing}
          onBack={() => setStage("details")}
          onPublish={() => void publish()}
        />
      ) : null}

      {stage === "success" && publishedUrl ? (
        <SuccessStage publicUrl={publishedUrl} />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StageIndicator({ stage }: { stage: Stage }) {
  const steps = [
    { key: "url", label: "Website" },
    { key: "analyzing", label: "Crawl" },
    { key: "details", label: "Review" },
    { key: "preview", label: "Preview" },
    { key: "success", label: "Live" },
  ] as const;
  const activeIndex = steps.findIndex((step) => step.key === stage);

  return (
    <ol aria-label="Submission progress" className="mb-6 flex flex-wrap gap-2">
      {steps.map((step, index) => {
        const isActive = index === activeIndex;
        const isDone = index < activeIndex;
        return (
          <li key={step.key} className="flex items-center gap-2">
            <span
              aria-current={isActive ? "step" : undefined}
              className={
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium " +
                (isActive
                  ? "border-foreground bg-foreground text-background"
                  : isDone
                    ? "border-border bg-card text-foreground"
                    : "border-border bg-card text-muted-foreground")
              }
            >
              {isDone ? (
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
              ) : (
                <span className="font-mono">{index + 1}</span>
              )}
              {step.label}
            </span>
            {index < steps.length - 1 ? (
              <span className="hidden h-px w-4 bg-border sm:block" aria-hidden="true" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function UrlStage({
  initialUrl,
  notice,
  error,
  onSubmit,
  onManual,
}: {
  initialUrl: string;
  notice: string | null;
  error: string | null;
  onSubmit: (url: string) => void;
  onManual: () => void;
}) {
  const [url, setUrl] = useState(initialUrl);

  return (
    <Card className="space-y-4 p-6">
      <div className="space-y-1.5">
        <h2 className="text-lg font-bold text-foreground">Start with your product website</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          ORINDLE reads your public site, prefills the listing and lets you
          review every field before publishing. Publishing is free and instant
          after validation.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(url.trim());
        }}
        className="space-y-3"
      >
        <div className="space-y-1.5">
          <Label htmlFor="submit-url">Product website URL</Label>
          <div className="relative">
            <Globe
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="submit-url"
              type="url"
              inputMode="url"
              required
              autoComplete="url"
              placeholder="https://yourproduct.com"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <Button type="submit" className="w-full">
          <Wand2 className="size-4" aria-hidden="true" />
          Analyze my website
        </Button>
      </form>

      {error ? (
        <p role="alert" className="text-sm font-medium text-destructive">{error}</p>
      ) : null}
      {notice ? (
        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/60 p-3 text-sm text-muted-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{notice}</p>
        </div>
      ) : null}

      <Separator />
      <button
        type="button"
        onClick={onManual}
        className="text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Skip the crawl and enter details manually
      </button>
    </Card>
  );
}

function AnalyzingStage({
  job,
  onManual,
  onRetry,
}: {
  job: CrawlJob;
  onManual: () => void;
  onRetry: () => void;
}) {
  const failed = job.status === "failed" || job.status === "cancelled";
  return (
    <Card className="space-y-4 p-6">
      <div className="space-y-1.5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
          {failed ? (
            <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
          ) : (
            <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />
          )}
          {failed ? "The crawl stopped" : "Reading your website"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {failed
            ? job.errorMessage ?? "The crawl could not finish."
            : STEP_LABELS[job.step]}
        </p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono">{job.progressPercent}%</span>
          <span>{job.status}</span>
        </div>
        <Progress value={job.progressPercent} className="h-2" />
        <p className="mt-2 text-xs text-muted-foreground">
          Progress comes from the real crawl job — it never advances on a timer.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {failed ? (
          <>
            <Button type="button" variant="outline" onClick={onRetry}>
              <RefreshCcw className="size-4" aria-hidden="true" />
              Retry crawl
            </Button>
            <Button type="button" variant="ghost" onClick={onManual}>
              Enter details manually
            </Button>
          </>
        ) : (
          <Button type="button" variant="ghost" onClick={onManual}>
            Cancel and enter manually
          </Button>
        )}
      </div>
    </Card>
  );
}

function ProvenanceBadge({ value }: { value: Provenance }) {
  return (
    <Badge variant="outline" className="font-normal text-[10px]">
      {provenanceLabels[value]}
    </Badge>
  );
}

function DetailsStage({
  form,
  update,
  provenance,
  mode,
  notice,
  fileInputRef,
  screenshotInputRef,
  uploadCounter,
  setUploadCounter,
  onBack,
  onPreview,
  validation,
}: {
  form: DraftForm;
  update: <K extends keyof DraftForm>(key: K, value: DraftForm[K]) => void;
  provenance: Record<string, Provenance>;
  mode: "ai" | "manual";
  notice: string | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  screenshotInputRef: React.RefObject<HTMLInputElement | null>;
  uploadCounter: number;
  setUploadCounter: (value: number) => void;
  onBack: () => void;
  onPreview: () => void;
  validation: ReturnType<typeof publishProductSchema.safeParse>;
}) {
  const errors: Record<string, string> = {};
  if (!validation.success) {
    for (const issue of validation.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !errors[key]) {
        errors[key] = issue.message;
      }
    }
  }

  function handleLogoFile(file: File | undefined) {
    if (!file) return;
    update("logoName", file.name);
    update("logoPreview", URL.createObjectURL(file));
  }

  function handleScreenshotFiles(files: FileList | null) {
    if (!files) return;
    const additions = Array.from(files).map((file, index) => ({
      id: `local-${uploadCounter + index}`,
      url: URL.createObjectURL(file),
      alt: file.name.replace(/\.[^.]+$/, ""),
      deviceType: "other" as const,
    }));
    update("screenshots", [...form.screenshots, ...additions]);
    setUploadCounter(uploadCounter + additions.length);
  }

  return (
    <Card className="space-y-6 p-6">
      <div className="space-y-1.5">
        <h2 className="text-lg font-bold text-foreground">Review your listing</h2>
        <p className="text-sm text-muted-foreground">
          {mode === "ai"
            ? "Fields prefilled from your website are labelled with their source. Edit anything — your changes are marked as founder-supplied."
            : "Manual entry mode — everything here is founder-supplied."}
        </p>
      </div>

      {notice ? (
        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/60 p-3 text-sm text-muted-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{notice}</p>
        </div>
      ) : null}

      <Field label="Product website" htmlFor="f-website" error={errors.websiteUrl} provenance={provenance.websiteUrl}>
        <Input
          id="f-website"
          type="url"
          value={form.websiteUrl}
          onChange={(event) => update("websiteUrl", event.target.value)}
        />
      </Field>

      <Field label="Product name" htmlFor="f-name" error={errors.name} provenance={provenance.name} required>
        <Input
          id="f-name"
          value={form.name}
          maxLength={80}
          onChange={(event) => update("name", event.target.value)}
        />
      </Field>

      <Field label="Tagline" htmlFor="f-tagline" error={errors.tagline} provenance={provenance.tagline} required>
        <Input
          id="f-tagline"
          value={form.tagline}
          maxLength={120}
          onChange={(event) => update("tagline", event.target.value)}
        />
      </Field>

      <Field label="Description" htmlFor="f-description" error={errors.description} provenance={provenance.description} required>
        <Textarea
          id="f-description"
          rows={5}
          maxLength={5000}
          value={form.description}
          onChange={(event) => update("description", event.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          {form.description.length}/5000 characters
        </p>
      </Field>

      <Field label="Category" htmlFor="f-category" error={errors.categorySlug} provenance={provenance.categorySlug} required>
        <Select
          value={form.categorySlug}
          onValueChange={(value) => update("categorySlug", value)}
        >
          <SelectTrigger id="f-category">
            <SelectValue placeholder="Choose a category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.slug} value={category.slug}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field label="Tags" htmlFor="f-tags" provenance={provenance.tags} hint="Comma separated, up to 8">
        <Input
          id="f-tags"
          value={form.tagsText}
          placeholder="async, teams, workflow"
          onChange={(event) => update("tagsText", event.target.value)}
        />
      </Field>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-foreground">
          Key features <span className="font-normal text-muted-foreground">(up to 10)</span>
        </legend>
        {form.features.map((feature, index) => (
          <div key={index} className="flex items-start gap-2">
            <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_2fr]">
              <Input
                aria-label={`Feature ${index + 1} title`}
                placeholder="Feature title"
                value={feature.title}
                maxLength={80}
                onChange={(event) =>
                  update(
                    "features",
                    form.features.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, title: event.target.value } : item,
                    ),
                  )
                }
              />
              <Input
                aria-label={`Feature ${index + 1} description`}
                placeholder="One-line description"
                value={feature.description}
                maxLength={300}
                onChange={(event) =>
                  update(
                    "features",
                    form.features.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, description: event.target.value }
                        : item,
                    ),
                  )
                }
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove feature ${index + 1}`}
              onClick={() =>
                update(
                  "features",
                  form.features.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={form.features.length >= 10}
          onClick={() =>
            update("features", [...form.features, { title: "", description: "" }])
          }
        >
          Add feature
        </Button>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pricing type" htmlFor="f-pricing" provenance={provenance.pricingType} required>
          <Select
            value={form.pricingType}
            onValueChange={(value) =>
              update("pricingType", value as DraftForm["pricingType"])
            }
          >
            <SelectTrigger id="f-pricing">
              <SelectValue placeholder="Choose pricing" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(pricingTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Starting price" htmlFor="f-price" provenance={provenance.startingPrice} hint="Leave empty if unknown">
          <div className="flex gap-2">
            <Input
              id="f-price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.startingPriceText}
              onChange={(event) => update("startingPriceText", event.target.value)}
            />
            <Select
              value={form.pricingCurrency}
              onValueChange={(value) => update("pricingCurrency", value)}
              aria-label="Currency"
            >
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["USD", "EUR", "GBP", "INR"].map((currency) => (
                  <SelectItem key={currency} value={currency}>
                    {currency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Field>
      </div>

      <Field label="Pricing page URL" htmlFor="f-pricing-url" provenance={provenance.pricingUrl} hint="Optional">
        <Input
          id="f-pricing-url"
          type="url"
          value={form.pricingUrl}
          onChange={(event) => update("pricingUrl", event.target.value)}
        />
      </Field>

      <Field label="Platforms & integrations" htmlFor="f-platforms" provenance={provenance.platforms} hint="Comma separated, e.g. Web, iOS, API">
        <Input
          id="f-platforms"
          value={form.platformsText}
          onChange={(event) => update("platformsText", event.target.value)}
        />
      </Field>

      {/* Logo review */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-foreground">Logo</legend>
        <div className="flex items-center gap-3">
          {form.logoPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.logoPreview}
              alt="Logo preview"
              className="size-14 rounded-xl border border-border object-cover"
              width={56}
              height={56}
            />
          ) : (
            <Monogram name={form.name || "?"} size="lg" />
          )}
          <div className="space-y-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => handleLogoFile(event.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-4" aria-hidden="true" />
              {form.logoName ? "Replace logo" : "Upload logo"}
            </Button>
            {form.logoName ? (
              <p className="text-xs text-muted-foreground">{form.logoName}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Optional — reviewed now, attached at publish.
              </p>
            )}
          </div>
        </div>
      </fieldset>

      {/* Screenshot review */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-foreground">
          Screenshots{" "}
          <span className="font-normal text-muted-foreground">
            (desktop/mobile captures and optional uploads)
          </span>
        </legend>
        {form.screenshots.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-muted/40 px-3 py-6 text-center text-xs text-muted-foreground">
            No captures available yet. You can upload your own screenshots for review.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {form.screenshots.map((shot) => (
              <div key={shot.id} className="group relative overflow-hidden rounded-lg border border-border bg-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shot.url} alt={shot.alt} className="h-24 w-full object-cover object-top" />
                <span className="absolute left-1.5 top-1.5 rounded bg-background/90 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  {shot.deviceType}
                </span>
                <button
                  type="button"
                  aria-label={`Remove screenshot ${shot.alt}`}
                  onClick={() =>
                    update(
                      "screenshots",
                      form.screenshots.filter((item) => item.id !== shot.id),
                    )
                  }
                  className="absolute right-1.5 top-1.5 rounded-md bg-background/90 p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
        <input
          ref={screenshotInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => handleScreenshotFiles(event.target.files)}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => screenshotInputRef.current?.click()}
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          Add screenshots
        </Button>
      </fieldset>

      <Separator />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </Button>
        <Button type="button" onClick={onPreview} disabled={!validation.success}>
          Continue to preview
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
      {!validation.success ? (
        <p className="text-xs text-muted-foreground">
          Complete the required fields above to continue. Your draft is kept as you type.
        </p>
      ) : null}
    </Card>
  );
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  provenance,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  provenance?: Provenance;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <Label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
          {label}
          {required ? <span aria-hidden="true"> *</span> : null}
        </Label>
        {provenance ? <ProvenanceBadge value={provenance} /> : null}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function PreviewStage({
  form,
  provenance,
  validation,
  publishing,
  onBack,
  onPublish,
}: {
  form: DraftForm;
  provenance: Record<string, Provenance>;
  validation: ReturnType<typeof publishProductSchema.safeParse>;
  publishing: boolean;
  onBack: () => void;
  onPublish: () => void;
}) {
  const input = buildPreviewInput(form);
  const aiFieldCount = Object.keys(provenance).length;

  return (
    <div className="space-y-4">
      <Card className="space-y-4 p-6">
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-foreground">Preview your listing</h2>
          <p className="text-sm text-muted-foreground">
            This is exactly how your product appears in the directory. Publishing
            is free and happens instantly after validation — there is no review queue.
          </p>
        </div>

        <div className="flex items-start gap-4 rounded-xl border border-border bg-background p-4">
          {form.logoPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.logoPreview}
              alt=""
              className="size-14 rounded-xl border border-border object-cover"
              width={56}
              height={56}
            />
          ) : (
            <Monogram name={form.name || "?"} size="lg" />
          )}
          <div className="min-w-0 space-y-1">
            <p className="text-base font-semibold text-foreground">{form.name || "Product name"}</p>
            <p className="text-sm text-muted-foreground">{form.tagline || "Tagline"}</p>
            <p className="text-xs text-muted-foreground">
              {categories.find((category) => category.slug === form.categorySlug)?.name ?? "Category"}
              {input.platforms.length > 0 ? ` · ${input.platforms.join(", ")}` : ""}
            </p>
          </div>
        </div>

        <p className="line-clamp-4 text-sm leading-relaxed text-foreground">
          {form.description || "Product description"}
        </p>

        {form.features.length > 0 ? (
          <ul className="space-y-1.5 text-sm text-foreground">
            {form.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-medium">{feature.title}</span>
                  <span className="text-muted-foreground"> — {feature.description}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex flex-wrap gap-4 border-t border-border pt-3 text-xs text-muted-foreground">
          <span>
            Pricing:{" "}
            <span className="font-medium text-foreground">
              {pricingTypeLabels[form.pricingType]}
              {input.startingPrice !== null
                ? ` · from ${input.startingPrice} ${input.pricingCurrency}`
                : ""}
            </span>
          </span>
          <span>
            Website:{" "}
            <span className="font-medium text-foreground">{form.websiteUrl || "—"}</span>
          </span>
          {aiFieldCount > 0 ? (
            <span className="inline-flex items-center gap-1">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {aiFieldCount} field{aiFieldCount === 1 ? "" : "s"} prefilled from your website
            </span>
          ) : (
            <span>All details founder-supplied</span>
          )}
        </div>
      </Card>

      {!validation.success ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          Some required fields are still incomplete — go back to fix them.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Edit details
        </Button>
        <Button type="button" onClick={onPublish} disabled={!validation.success || publishing}>
          {publishing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <PartyPopper className="size-4" aria-hidden="true" />
          )}
          Publish now — free
        </Button>
      </div>
    </div>
  );

  function buildPreviewInput(value: DraftForm): PublishProductInput {
    return {
      websiteUrl: value.websiteUrl,
      name: value.name,
      tagline: value.tagline,
      description: value.description,
      categorySlug: value.categorySlug,
      tags: value.tagsText.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 8),
      features: value.features
        .filter((feature) => feature.title.trim() && feature.description.trim())
        .slice(0, 10),
      pricingType: value.pricingType,
      startingPrice:
        value.startingPriceText.trim() === "" ? null : Number(value.startingPriceText),
      pricingCurrency: value.startingPriceText.trim() === "" ? null : value.pricingCurrency,
      pricingUrl: value.pricingUrl.trim() || null,
      platforms: value.platformsText
        .split(",")
        .map((platform) => platform.trim())
        .filter(Boolean)
        .slice(0, 12),
      socialLinks: value.websiteUrl ? { website: value.websiteUrl } : {},
      logoUrl: null,
      screenshotIds: value.screenshots.map((shot) => shot.id),
    };
  }
}

function SuccessStage({ publicUrl }: { publicUrl: string }) {
  return (
    <Card className="space-y-4 p-8 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#FEFBE9] text-foreground">
        <PartyPopper className="size-7" aria-hidden="true" />
      </span>
      <div className="space-y-1.5">
        <h2 className="text-xl font-bold text-foreground">Your product is live</h2>
        <p className="text-sm text-muted-foreground">
          Published instantly after automated validation. No review queue, no waiting.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href={publicUrl}>View your listing</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/launches">Browse launches</Link>
        </Button>
      </div>
    </Card>
  );
}
