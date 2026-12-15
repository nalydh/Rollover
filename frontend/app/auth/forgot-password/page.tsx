"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2, Mail } from "lucide-react";
import { Wordmark } from "@/components/ui/wordmark";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [countdown]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Something went wrong. Please try again.");
        return;
      }

      setSubmitted(true);
      setCountdown(30);
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (countdown > 0) return;
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Something went wrong. Please try again.");
        return;
      }

      setCountdown(30);
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-surface">

      {/* ── Left brand panel ── */}
      <div className="ground-night hidden lg:flex lg:w-1/2 flex-col justify-between bg-night p-12 relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute top-[25%] left-[20%] h-[500px] w-[500px] rounded-full bg-action/20 blur-[100px]" />
        </div>
        <Link href="/" className="relative z-10 inline-flex items-center w-fit">
          <Wordmark tone="night" className="text-[26px]" />
        </Link>
        <div className="relative z-10 space-y-4">
          <h1 className="text-4xl font-bold leading-tight text-on-night">
            No worries —<br />
            <span className="text-lime">it happens.</span>
          </h1>
          <p className="text-on-night-muted text-base leading-relaxed max-w-sm">
            Enter your email address and we&apos;ll send you a link to reset your password.
          </p>
        </div>
        <p className="relative z-10 text-xs text-ink">Manual first. Always.</p>
      </div>

      {/* ── Right form panel ── */}
      <div className="relative flex flex-1 flex-col justify-center px-6 py-12 lg:px-16 bg-surface">
        <div className="absolute top-6 left-6">
          <Link
            href="/auth/signin"
            className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to sign in
          </Link>
        </div>

        <div className="mx-auto w-full max-w-sm">
          {submitted ? (
            /* ── Success state ── */
            <div className="text-center space-y-5">
              <div className="flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gain-soft">
                  <Mail className="h-8 w-8 text-gain" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-ink">
                Check your inbox
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                If <strong>{email} </strong> is registered, you&apos;ll receive a password reset link
                within a few minutes. The link expires in <strong>15 minutes</strong>.
              </p>
              <p className="text-xs text-ink-muted">
                Didn&apos;t get it? Check your spam folder or{" "}
                <button
                  onClick={handleResend}
                  disabled={countdown > 0 || isLoading}
                  className="text-gain hover:text-gain font-medium disabled:text-ink-muted disabled:cursor-not-allowed transition-colors"
                >
                  {countdown > 0 ? `resend again in ${countdown}s` : "resend link"}
                </button>
              </p>
              <button
                 onClick={() => { setSubmitted(false); setEmail(""); }}
                 className="text-xs text-ink-muted hover:text-ink-muted font-medium mt-1"
              >
                Or try a different email
              </button>
            </div>
          ) : (
            /* ── Form state ── */
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-ink">
                  Forgot your password?
                </h2>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Enter your email and we&apos;ll send you a reset link.
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-lg border border-loss/40 bg-loss-soft px-4 py-3 text-sm text-loss">
                  {error}
                </div>
              )}

              <form id="forgot-password-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="block text-sm font-medium text-ink mb-1.5">
                    Email
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-focus/40 focus:border-gain transition-all"
                  />
                </div>

                <button
                  id="forgot-submit-button"
                  type="submit"
                  disabled={isLoading || !email}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-night hover:bg-night text-on-night py-2.5 text-sm font-semibold transition-all duration-200 shadow-sm disabled:opacity-50 group mt-2"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Send reset link
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-ink-muted">
                Remember it?{" "}
                <Link href="/auth/signin" className="font-medium text-gain hover:text-gain transition-colors">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
