"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, MailCheck } from "lucide-react";
import { API_BASE, AuthHeading, AuthShell, LogInScene } from "../components/AuthShell";

function Verify() {
  const token = useSearchParams().get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const [message, setMessage] = useState("");
  const requested = useRef(false);

  useEffect(() => {
    // React strict mode runs effects twice in dev; a second request would hit
    // an already-used token and report a false failure.
    if (!token || requested.current) return;
    requested.current = true;
    fetch(`${API_BASE}/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (res.ok) setStatus("success");
        else {
          setStatus("error");
          setMessage(typeof data.detail === "string" ? data.detail : "");
        }
      })
      .catch(() => setStatus("error"));
  }, [token]);

  if (status === "loading") {
    return (
      <div className="flex items-center gap-3 text-body text-ink-muted">
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        Confirming your email…
      </div>
    );
  }

  if (status === "success") {
    return (
      <div>
        <span className="mb-6 inline-flex size-14 items-center justify-center rounded-full bg-lime text-on-lime">
          <MailCheck className="size-6" aria-hidden="true" />
        </span>
        <AuthHeading title="You're confirmed" sub="Log in and a short setup takes you to your first check-in." />
        <Link
          href="/auth/signin?verified=1"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-action font-display text-[17px] font-medium text-on-action hover:bg-action-hover"
        >
          Log in
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading
        title="That link didn't work"
        sub={`${message ? `${message}. ` : ""}Log in and we'll offer to send a fresh one.`}
      />
      <Link href="/auth/signin" className="font-medium text-ink underline underline-offset-4">
        Go to log in
      </Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      eyebrow="Time for your money, once a week"
      headline="Know where you stand. Then get on with your week."
      intro="One quick confirmation, then a short setup."
      art={<LogInScene />}
    >
      <Suspense fallback={<Loader2 className="size-6 animate-spin text-ink-muted" aria-hidden="true" />}>
        <Verify />
      </Suspense>
    </AuthShell>
  );
}
