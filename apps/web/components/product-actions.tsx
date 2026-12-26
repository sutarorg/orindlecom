"use client";

import { useState } from "react";
import { Bookmark, Check, Share2, Triangle } from "lucide-react";
import { publicService } from "@/lib/services";
import type { Product } from "@/lib/types";

export function ProductVote({ product }: { product: Pick<Product, "id" | "name" | "upvotes" | "hasVoted"> }) {
  const [message, setMessage] = useState("");
  const [votes, setVotes] = useState(product.upvotes);
  const [voted, setVoted] = useState(product.hasVoted);
  return <div className="vote-wrap"><button className={`vote-button ${voted ? "voted" : ""}`} aria-label={`Upvote ${product.name}, ${votes} votes`} aria-pressed={voted} onClick={async () => { const result = await publicService.vote(product.id); if (result.ok) { setVotes(result.data.upvotes); setVoted(result.data.hasVoted); setMessage(""); } else setMessage(result.message); }}><Triangle size={15} fill="currentColor" /><span>{votes}</span></button>{message && <span className="action-feedback" role="status">{message}</span>}</div>;
}

export function ProductActions({ product }: { product: Product }) {
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(product.bookmarked);
  return <div className="product-actions"><button className="button button-outline" aria-pressed={bookmarked} onClick={async () => { const result = await publicService.bookmark(product.id); if (result.ok) { setBookmarked(result.data.bookmarked); setMessage(""); } else setMessage(result.message); }}><Bookmark size={17} />{bookmarked ? "Bookmarked" : "Bookmark"}</button><button className="button button-outline" onClick={async () => { try { if (navigator.share) await navigator.share({ title: product.name, url: window.location.href }); else { await navigator.clipboard.writeText(window.location.href); setCopied(true); } } catch { setMessage("Sharing was cancelled or is unavailable in this browser."); } }}>{copied ? <Check size={17} /> : <Share2 size={17} />}{copied ? "Link copied" : "Share"}</button>{message && <p role="status" className="form-feedback">{message}</p>}</div>;
}
