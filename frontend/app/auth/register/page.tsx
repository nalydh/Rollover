"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { ArrowRight, MailCheck } from "lucide-react";
import { PASSWORD_CHECKS, passwordValid } from "@/components/PasswordStrength";
import {
  API_BASE,
  AuthHeading,
  AuthShell,
  AuthToggle,
  CheckRow,
  GoogleButton,
  Notice,
  PasswordField,
  SignUpScene,
  SubmitButton,
  TextField,
  formatMemberNo,
} from "../components/AuthShell";
import { cn } from "@/lib/utils";

/* A calm strength bar: one segment per rule, no red, and plain words. */
function StrengthHint({ password }: { password: string }) {
  const passed = PASSWORD_CHECKS.filter((c) => c.test(password)).length;
  const missing = PASSWORD_CHECKS.filter((c) => !c.test(password)).map((c) => c.label.toLowerCase());
  return (
    <div className="flex items-center gap-3 pl-1">
      <span className="flex gap-1.5" aria-hidden="true">
        {PASSWORD_CHECKS.map((c, i) => (
          <span key={c.label} className={cn("h-1.5 w-6 rounded-full", i < passed ? "bg-action" : "bg-line")} />
        ))}
      </span>
      <span className="text-[13px] leading-5 text-ink-muted">
        {password.length === 0
          ? "8+ characters, with a capital letter and a number."
          : missing.length === 0
            ? "Good to go."
            : `Still needs: ${missing.join(", ")}.`}
      </span>
    </div>
  );
}

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [optIn, setOptIn] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [memberNo, setMemberNo] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/auth/next-member-number`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setMemberNo(d?.next ?? null))
      .catch(() => setMemberNo(null));
  }, []);

  // Errors only show once the user has tried to submit.
  const emailError = submitted && !/^\S+@\S+\.\S+$/.test(email.trim()) ? "Enter the email you'd like to use." : null;
  const passwordError = submitted && !passwordValid(password) ? "Your password needs a few more characters." : null;
  const termsError = submitted && !agreed;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || !passwordValid(password) || !agreed) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, marketing_emails_enabled: optIn }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(
          data.detail === "Email already registered"
            ? "There's already an account with that email. Try logging in instead."
            : typeof data.detail === "string"
              ? data.detail
              : "We couldn't create your account. Check your details and try again."
        );
        return;
      }
      setSentTo(email.trim());
    } catch {
      setError("We couldn't reach Rollover. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    if (!agreed) {
      setSubmitted(true);
      setError("Tick that you agree to the Terms and Privacy policy first.");
      return;
    }
    setGoogleLoading(true);
    document.cookie = `marketing_consent=${optIn}; path=/; max-age=3600; samesite=lax`;
    await signIn("google", { callbackUrl: "/welcome" });
  }

  async function resend() {
    if (!sentTo) return;
    await fetch(`${API_BASE}/auth/resend-verification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: sentTo }),
    }).catch(() => null);
    setResent(true);
  }

  return (
    <AuthShell
      eyebrow="Time for your money, once a week"
      headline={
        <>
          Know where you stand. Then get on with your week.
        </>
      }
      intro="A few calm minutes a week: type your balances, read one insight, see your net worth next to the cash you can actually use."
      art={<SignUpScene memberNo={formatMemberNo(memberNo)} />}
    >
      {sentTo ? (
        <div>
          <span className="mb-6 inline-flex size-14 items-center justify-center rounded-full bg-lime text-on-lime">
            <MailCheck className="size-6" aria-hidden="true" />
          </span>
          <AuthHeading title="Check your email" sub={`We sent a link to ${sentTo}. Open it to confirm it's you, then you'll go straight into a short setup.`} />
          <p className="text-body text-ink-muted">
            Nothing there after a minute? Check spam, or{" "}
            <button type="button" onClick={resend} disabled={resent} className="font-medium text-ink underline underline-offset-4 disabled:no-underline disabled:opacity-60">
              {resent ? "we've sent another" : "send it again"}
            </button>
            .
          </p>
          <p className="mt-8 text-body text-ink-muted">
            Already confirmed?{" "}
            <Link href="/auth/signin" className="font-medium text-ink underline underline-offset-4">
              Log in
            </Link>
          </p>
        </div>
      ) : (
        <>
          <AuthToggle active="signup" />
          <AuthHeading title="Create your account" sub="Free. Takes about a minute, then a short setup." />
          {error && <Notice tone="error">{error}</Notice>}
          <GoogleButton label="Sign up with Google" loading={googleLoading} onClick={handleGoogle} />
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={emailError}
            />
            <PasswordField
              label="Password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
              error={passwordError}
              hint={<StrengthHint password={password} />}
            />
            <div className="flex flex-col gap-2.5">
              <CheckRow checked={agreed} onChange={setAgreed} error={termsError}>
                I agree to the{" "}
                <Link href="/terms" target="_blank" className="underline underline-offset-4">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank" className="underline underline-offset-4">
                  Privacy policy
                </Link>
                .
              </CheckRow>
              {termsError && <p className="pl-8 text-body-sm text-loss">Tick this to create your account.</p>}
              <CheckRow checked={optIn} onChange={setOptIn}>
                Send me the odd tip and birthday note by email. Optional, and you can stop any time.
              </CheckRow>
            </div>
            <SubmitButton loading={loading}>
              Create account
              <ArrowRight className="size-5" aria-hidden="true" />
            </SubmitButton>
          </form>
          <p className="mt-4 text-center text-body-sm text-ink-muted">
            Already have an account?{" "}
            <Link href="/auth/signin" className="font-medium text-ink underline underline-offset-4">
              Log in
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
