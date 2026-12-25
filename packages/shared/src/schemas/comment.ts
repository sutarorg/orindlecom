import { z } from "zod";

/** Comment author as shown publicly. */
export const commentAuthorSchema = z.object({
  username: z.string().min(1),
  displayName: z.string().min(1),
  avatarUrl: z.string().nullable(),
});

export type CommentAuthor = z.infer<typeof commentAuthorSchema>;

const commentCoreFields = {
  id: z.string().min(1),
  productId: z.string().min(1),
  parentId: z.string().nullable(),
  content: z.string().min(1).max(4000),
  author: commentAuthorSchema,
  /** Computed server-side from product ownership + profile verification. */
  isMakerReply: z.boolean(),
  likeCount: z.number().int().nonnegative(),
  /** Whether the current viewer liked this comment (null when logged out). */
  likedByViewer: z.boolean().nullable(),
  /** ISO 8601 */
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
};

/**
 * One-level replies only (MVP): a reply never has children, so the schema
 * stays non-recursive. `isMakerReply` is never accepted from the client.
 */
export const commentReplySchema = z.object(commentCoreFields);

export type CommentReply = z.infer<typeof commentReplySchema>;

export const commentSchema = z.object(commentCoreFields).extend({
  replies: z.array(commentReplySchema),
});

export type Comment = z.infer<typeof commentSchema>;

export const commentListSchema = z.object({
  items: z.array(commentSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  perPage: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
});

export type CommentList = z.infer<typeof commentListSchema>;

export const createCommentSchema = z.object({
  productId: z.string().min(1),
  /** Optional one-level parent (must be a top-level comment on the same product). */
  parentId: z.string().min(1).nullish(),
  content: z.string().trim().min(1).max(4000),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
