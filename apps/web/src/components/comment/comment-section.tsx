"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CornerDownRight, Heart, Loader2, Send } from "lucide-react";

import type { Comment, CommentList } from "@orindle/shared";

import { apiPost, isNotConnected, isUnauthenticated } from "@/lib/api-client";
import { Monogram } from "@/components/shared/monogram";
import { formatRelativeDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

/**
 * Community discussion — comments with one-level replies, likes and verified
 * Maker replies. Signed-out visitors see a clear sign-in prompt; posting is
 * wired to the typed comments endpoint (401 until Prompt 3/7).
 */
export function CommentSection({
  productSlug,
  initialComments,
  session,
}: {
  productSlug: string;
  initialComments: CommentList;
  session: { userId: string } | null;
}) {
  const router = useRouter();
  const [comments, setComments] = useState<CommentList>(initialComments);
  const [draft, setDraft] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [openReplyFor, setOpenReplyFor] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function requireSession(action: () => void) {
    if (!session) {
      toast.message("Sign in to join the discussion", {
        description: "Comments are tied to your account.",
        action: { label: "Sign in", onClick: () => router.push("/login") },
      });
      return;
    }
    action();
  }

  async function submitComment(parentId: string | null, content: string) {
    requireSession(async () => {
      setSubmitting(true);
      try {
        const envelope = await apiPost<{ comment: Comment }>(
          `/api/products/${productSlug}/comments`,
          { content, parentId },
        );
        if (!envelope.data) {
          toast.error("Could not post your comment", {
            description: "The server returned an empty response. Please try again.",
          });
          return;
        }
        const comment = envelope.data.comment;
        if (parentId) {
          setComments((current) => ({
            ...current,
            items: current.items.map((item) =>
              item.id === parentId
                ? { ...item, replies: [...item.replies, comment] }
                : item,
            ),
          }));
          setOpenReplyFor(null);
          setReplyDrafts((current) => ({ ...current, [parentId]: "" }));
        } else {
          setComments((current) => ({
            ...current,
            items: [comment, ...current.items],
            total: current.total + 1,
          }));
          setDraft("");
        }
        toast.success(parentId ? "Reply posted" : "Comment posted");
      } catch (error) {
        if (isUnauthenticated(error)) {
          router.push("/login");
          return;
        }
        toast.error(
          isNotConnected(error) ? "Comments are not connected yet" : "Could not post your comment",
          {
            description: isNotConnected(error)
              ? "The discussion service is not connected in this environment."
              : "Please try again in a moment.",
          },
        );
      } finally {
        setSubmitting(false);
      }
    });
  }

  return (
    <section aria-labelledby="discussion-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2
          id="discussion-heading"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          Discussion
          <span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
            {comments.total}
          </span>
        </h2>
      </div>

      {session ? (
        <Card className="space-y-2 p-3">
          <label htmlFor="comment-draft" className="sr-only">
            Write a comment
          </label>
          <Textarea
            id="comment-draft"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Share experience, ask the maker a question…"
            maxLength={4000}
            rows={3}
            className="resize-none"
          />
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              disabled={submitting || draft.trim().length === 0}
              onClick={() => submitComment(null, draft.trim())}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              Post comment
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-sm text-muted-foreground">
            Sign in to ask the maker a question or share your experience.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href="/login">Sign in to comment</Link>
          </Button>
        </Card>
      )}

      {comments.items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
          No comments yet. Be the first to share what you think.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.items.map((comment) => (
            <li key={comment.id}>
              <Card className="space-y-2 p-4">
                <CommentBody
                  comment={comment}
                  session={session}
                  onLike={() => {
                    requireSession(() => {
                      toast.message("Likes are not connected yet", {
                        description:
                          "The discussion service is not connected in this environment.",
                      });
                    });
                  }}
                  onReply={() =>
                    requireSession(() =>
                      setOpenReplyFor((current) =>
                        current === comment.id ? null : comment.id,
                      ),
                    )
                  }
                />

                {comment.replies.length > 0 ? (
                  <ul className="space-y-2 border-l-2 border-border pl-3">
                    {comment.replies.map((reply) => (
                      <li key={reply.id}>
                        <CommentBody comment={reply} session={session} nested />
                      </li>
                    ))}
                  </ul>
                ) : null}

                {openReplyFor === comment.id ? (
                  <div className="flex items-start gap-2 pl-8">
                    <label htmlFor={`reply-${comment.id}`} className="sr-only">
                      Reply to {comment.author.displayName}
                    </label>
                    <Textarea
                      id={`reply-${comment.id}`}
                      value={replyDrafts[comment.id] ?? ""}
                      onChange={(event) =>
                        setReplyDrafts((current) => ({
                          ...current,
                          [comment.id]: event.target.value,
                        }))
                      }
                      placeholder={`Reply to ${comment.author.displayName}…`}
                      rows={2}
                      className="resize-none text-sm"
                    />
                    <Button
                      type="button"
                      size="sm"
                      disabled={
                        submitting ||
                        (replyDrafts[comment.id] ?? "").trim().length === 0
                      }
                      onClick={() =>
                        submitComment(comment.id, (replyDrafts[comment.id] ?? "").trim())
                      }
                    >
                      Reply
                    </Button>
                  </div>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CommentBody({
  comment,
  session,
  nested = false,
  onLike,
  onReply,
}: {
  comment: Comment | Comment["replies"][number];
  session: { userId: string } | null;
  nested?: boolean;
  onLike?: () => void;
  onReply?: () => void;
}) {
  return (
    <div className="flex items-start gap-3">
      {comment.author.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={comment.author.avatarUrl}
          alt=""
          className="size-8 rounded-full border border-border object-cover"
          width={32}
          height={32}
          loading="lazy"
        />
      ) : (
        <Monogram name={comment.author.displayName} size="sm" />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/founders/${comment.author.username}`}
            className="text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {comment.author.displayName}
          </Link>
          {comment.isMakerReply ? (
            <span className="rounded-full bg-[#FEFBE9] px-2 py-0.5 text-[11px] font-medium text-foreground">
              Maker
            </span>
          ) : null}
          <time dateTime={comment.createdAt} className="text-xs text-muted-foreground">
            {formatRelativeDate(comment.createdAt)}
          </time>
        </div>
        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-foreground">
          {comment.content}
        </p>
        {!nested ? (
          <div className="mt-2 flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onLike}
              aria-label={`Like comment by ${comment.author.displayName}`}
              className="h-8 gap-1 px-2 text-xs text-muted-foreground"
            >
              <Heart className="size-3.5" aria-hidden="true" />
              <span className="font-mono">{comment.likeCount}</span>
            </Button>
            {session ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onReply}
                className="h-8 gap-1 px-2 text-xs text-muted-foreground"
              >
                <CornerDownRight className="size-3.5" aria-hidden="true" />
                Reply
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
