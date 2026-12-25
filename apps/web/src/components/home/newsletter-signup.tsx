"use client";

import { useState } from "react";
import { Loader2, MailCheck, Send } from "lucide-react";

import { apiPost, isNotConnected } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

/**
 * Newsletter signup — explicit consent, clear success/error feedback.
 * Honest when the subscription service is not connected.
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
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-5">
        <span className="flex size-10 items-center justify-center rounded-full bg-[#FEFBE9] text-foreground">
          <MailCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold text-foreground">Subscribed</p>
          <p className="text-sm text-muted-foreground">
            Confirmation is on its way. Unsubscribe anytime.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <Input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-11 border-border bg-card"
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
        One useful email a week about new launches and guides. No spam, unsubscribe anytime.
      </p>
      {status === "error" && message ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {message}
        </p>
      ) : null}
    </form>
  );
}
