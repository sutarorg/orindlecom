"use client";

import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import type { Comment } from "@/lib/types";
import { publicService } from "@/lib/services";

export function Discussion({ productId, comments = [] }: { productId: string; comments?: Comment[] }) {
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [items, setItems] = useState(comments);
  return <section className="detail-section discussion"><h2>Community discussion <span>{items.length}</span></h2><p className="muted">Ask a question, share useful feedback, and be kind.</p><form onSubmit={async (event) => { event.preventDefault(); const result = await publicService.comment(productId, body); if (result.ok) { setItems((current) => [...current, result.data]); setBody(""); setMessage(""); } else setMessage(result.message); }}><label htmlFor="comment-body" className="sr-only">Your comment</label><textarea id="comment-body" value={body} onChange={(event) => setBody(event.target.value)} placeholder="What would you like to ask the maker?" required /><button className="button button-primary button-sm" type="submit"><Send size={14} />Post comment</button></form>{message && <p className="form-feedback" role="status">{message}</p>}{items.length === 0 ? <div className="discussion-empty"><MessageCircle size={22} /><p>No comments yet. Start a useful conversation.</p></div> : <ul className="comments">{items.map((comment) => <CommentItem key={comment.id} comment={comment} productId={productId} />)}</ul>}</section>;
}

function CommentItem({ comment, productId, reply = false }: { comment: Comment; productId: string; reply?: boolean }) {
  const [showReply, setShowReply] = useState(false);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [likes, setLikes] = useState(comment.likes);
  const [replies, setReplies] = useState(comment.replies);
  return <li className={reply ? "comment reply" : "comment"}><strong>{comment.author.name}</strong>{comment.maker && <span className="maker-badge">Verified Maker</span>}<p>{comment.body}</p><div className="comment-actions"><button onClick={async () => { const result = await publicService.likeComment(comment.id); if (result.ok) { setLikes(result.data.likes); setMessage(""); } else setMessage(result.message); }}>Like · {likes}</button>{!reply && <button onClick={() => setShowReply(!showReply)}>Reply</button>}<button onClick={async () => { const result = await publicService.reportComment(comment.id, "User report"); setMessage(result.ok ? "Report received." : result.message); }}>Report</button></div>{showReply && <form onSubmit={async (event) => { event.preventDefault(); const result = await publicService.comment(productId, text, comment.id); if (result.ok) { setReplies((current) => [...current, result.data]); setText(""); setShowReply(false); setMessage(""); } else setMessage(result.message); }}><label className="sr-only" htmlFor={`reply-${comment.id}`}>Reply</label><input id={`reply-${comment.id}`} value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a reply…" required /><button type="submit">Reply</button></form>}{message && <p role="status">{message}</p>}{!reply && replies.length > 0 && <ul>{replies.map((item) => <CommentItem key={item.id} comment={item} productId={productId} reply />)}</ul>}</li>;
}
