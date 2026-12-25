"use client";

import { useState } from "react";
import { ArrowUpRight, LogIn, Mail } from "lucide-react";
import { SITE } from "@/lib/config";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function AuthDialog({ mobile = false }: { mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><button className={mobile ? "mobile-signin" : "signin-button"}><LogIn size={16} aria-hidden="true" />Sign in</button></DialogTrigger>
    <DialogContent>
      <div className="dialog-symbol"><LogIn size={26} /></div>
      <DialogTitle>Welcome to ORINDLE.</DialogTitle>
      <DialogDescription>Sign in will let you launch products, vote, bookmark and join conversations.</DialogDescription>
      <div className="notice"><strong>Account access is not connected yet.</strong><p>No sign-in request has been sent. You can explore the directory and guides without an account.</p></div>
      <a className="button button-primary" href={`mailto:${SITE.email}`}><Mail size={17} />Contact Tejas<ArrowUpRight size={16} /></a>
    </DialogContent>
  </Dialog>;
}
