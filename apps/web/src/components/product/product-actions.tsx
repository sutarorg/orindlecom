"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowBigUp,
  Bookmark,
  Check,
  ExternalLink,
  Flag,
  Link2,
  Share2,
} from "lucide-react";

import type { ProductDetail } from "@orindle/shared";

import { apiPost, isNotConnected, isUnauthenticated } from "@/lib/api-client";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/**
 * Product actions — every control is a real interaction wired to typed
 * service endpoints. Signed-out visitors get honest sign-in prompts; the
 * NOT_CONNECTED case explains the feature is unavailable in this
 * environment instead of pretending success.
 */
export function ProductActions({
  product,
  session,
}: {
  product: Pick<ProductDetail, "id" | "slug" | "name" | "websiteUrl" | "upvoteCount">;
  session: { userId: string } | null;
}) {
  const router = useRouter();
  const [upvoted, setUpvoted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleUpvote() {
    if (!session) {
      toast.message("Sign in to upvote", {
        description: "Upvotes are tied to your account so every product gets one vote per person.",
        action: { label: "Sign in", onClick: () => router.push("/login") },
      });
      return;
    }
    try {
      await apiPost("/api/votes", { productId: product.id });
      setUpvoted(true);
      toast.success("Upvote recorded", { description: `${product.name} thanks you.` });
    } catch (error) {
      if (isUnauthenticated(error)) {
        router.push("/login");
        return;
      }
      toast.error(isNotConnected(error) ? "Voting is not connected yet" : "Could not record your upvote", {
        description: isNotConnected(error)
          ? "The voting service is not connected in this environment."
          : "Please try again in a moment.",
      });
    }
  }

  async function handleBookmark() {
    if (!session) {
      toast.message("Sign in to bookmark", {
        description: "Bookmarks are private to your account.",
        action: { label: "Sign in", onClick: () => router.push("/login") },
      });
      return;
    }
    try {
      await apiPost(`/api/bookmarks/${product.id}`);
      setBookmarked(true);
      toast.success("Saved to your bookmarks");
    } catch (error) {
      if (isUnauthenticated(error)) {
        router.push("/login");
        return;
      }
      toast.error("Could not save this product", {
        description: "Please try again in a moment.",
      });
    }
  }

  async function handleShare() {
    const url = `${siteConfig.url}/launches/${product.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // User dismissed the share sheet — no error toast needed.
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm">
        <a
          href={product.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5"
        >
          Visit Website
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </Button>

      <Button
        type="button"
        variant={upvoted ? "secondary" : "outline"}
        size="sm"
        onClick={handleUpvote}
        aria-pressed={upvoted}
        className="inline-flex items-center gap-1.5"
      >
        <ArrowBigUp className="size-4" aria-hidden="true" />
        Upvote
        <span className="font-mono text-xs">{product.upvoteCount}</span>
      </Button>

      <Button
        type="button"
        variant={bookmarked ? "secondary" : "outline"}
        size="sm"
        onClick={handleBookmark}
        aria-pressed={bookmarked}
        aria-label={bookmarked ? "Saved to bookmarks" : "Bookmark this product"}
        className="inline-flex items-center gap-1.5"
      >
        {bookmarked ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <Bookmark className="size-4" aria-hidden="true" />
        )}
        {bookmarked ? "Saved" : "Bookmark"}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleShare}
        aria-label="Share this product"
        className="inline-flex items-center gap-1.5"
      >
        {copied ? (
          <Link2 className="size-4" aria-hidden="true" />
        ) : (
          <Share2 className="size-4" aria-hidden="true" />
        )}
        {copied ? "Copied" : "Share"}
      </Button>

      <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
        <a
          href={`mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
            `Report product: ${product.name}`,
          )}&body=${encodeURIComponent(
            `I want to report ${siteConfig.url}/launches/${product.slug} because…\n\n`,
          )}`}
          className="inline-flex items-center gap-1.5"
        >
          <Flag className="size-3.5" aria-hidden="true" />
          Report
        </a>
      </Button>
    </div>
  );
}
