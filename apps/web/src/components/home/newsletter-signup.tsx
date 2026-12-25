"use client";

import { useState } from "react";
import { Loader2, MailCheck, MailPlus, Send } from "lucide-react";

import { apiPost, isNotConnected } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

/**
 * Newsletter signup — explicit consent, clear success/error feedback.
 * Presented as a warm two-panel band: the pitch and an icon panel on the left,
 * the form on the right. Honest when the subscription service is not connected.
 */
export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage(null);
    try {
      await apiPost("/api/newsletter/subscribe", { email: email.trim() });
      setStatus("success");
      setEmail("");
      toast.success("You're on the list", {
        description: "One useful email a week. Unsubscribe anytime.",
      });
    } catch (error) {
      setStatus("error");
      setMessage(
        isNotConnected(error)
          ? "Newsletter signup is not connected in this environment — your address was not stored."
          : "That address could not be subscribed. Please try again.",
      );
    }
  }

  if (status === "success") {
    return (
      <div className="flex items-center gap-4 rounded-xl border border-border bg-highlight-butter p-6">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-card text-foreground">
          <MailCheck className="size-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-base font-semibold text-foreground">Subscribed</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Confirmation is on its way. One email a week — unsubscribe anytime.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-[1fr_1.2fr]">
      {/* Pitch panel */}
      <div className="relative flex flex-col justify-center gap-3 bg-highlight-butter p-6">
        <span className="inline-flex size-11 items-center justify-center rounded-xl bg-card text-foreground">
          <MailPlus className="size-5" aria-hidden="true" />
        </span>
        <h3 className="text-lg font-bold text-foreground">
          One useful email, every week
        </h3>
        <ul className="space-y-1.5 text-sm leading-relaxed text-foreground/80">
          <li>· New launches worth a look</li>
          <li>· Practical guides from the editorial team</li>
          <li>· No spam, no selling your address</li>
        </ul>
      </div>

      {/* Form panel */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col justify-center gap-2 p-6"
      >
        <label
          htmlFor="newsletter-email"
          className="text-sm font-semibold text-foreground"
        >
          Get the ORINDLE weekly
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="newsletter-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-11 border-border bg-background"
          />
          <Button type="submit" size="lg" className="h-11" disabled={status === "loading"}>
            {status === "loading" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            Subscribe
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          By subscribing you agree to receive ORINDLE emails. Consent is explicit
          and you can withdraw it anytime.
        </p>
        {status === "error" && message ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {message}
          </p>
        ) : null}
      </form>
    </div>
  );
}
