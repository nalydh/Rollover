"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import { API_BASE, AuthHeading, AuthShell, LogInScene, Notice, SubmitButton, TextField } from "../components/AuthShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function send(address: string) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address }),
    });
    if (!res.ok) throw new Error();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (!email.trim()) return;
    setLoading(true);
    try {
      await send(email.trim());
      setSentTo(email.trim());
    } catch {
      setError("We couldn't send the link just now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Reset your password"
      headline="Back in a minute."
      intro="We'll email you a link to choose a new password."
      art={<LogInScene />}
    >
      {sentTo ? (
        <div>
          <span className="mb-6 inline-flex size-14 items-center justify-center rounded-full bg-lime text-on-lime">
            <MailCheck className="size-6" aria-hidden="true" />
          </span>
          <AuthHeading
            title="Check your email"
            sub={`If there's a Rollover account for ${sentTo}, a link to reset your password is on its way. It works for an hour.`}
          />
          <Link href="/auth/signin" className="inline-flex items-center gap-2 font-medium text-ink underline underline-offset-4">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to log in
          </Link>
        </div>
      ) : (
        <>
          <Link href="/auth/signin" className="mb-8 inline-flex w-fit items-center gap-2 text-body-sm text-ink-muted hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to log in
          </Link>
          <AuthHeading title="Forgot your password?" sub="Enter your email and we'll send you a link." />
          {error && <Notice tone="error">{error}</Notice>}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={submitted && !email.trim() ? "Enter your email." : null}
            />
            <SubmitButton loading={loading}>
              Send reset link
              <ArrowRight className="size-5" aria-hidden="true" />
            </SubmitButton>
          </form>
        </>
      )}
    </AuthShell>
  );
}
