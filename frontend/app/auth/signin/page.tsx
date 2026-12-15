"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { ArrowRight } from "lucide-react";
import {
  API_BASE,
  AuthHeading,
  AuthShell,
  AuthToggle,
  CheckRow,
  GoogleButton,
  LogInScene,
  Notice,
  PasswordField,
  SubmitButton,
  TextField,
} from "../components/AuthShell";
import { rememberDevice } from "@/components/AuthProvider";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [unverified, setUnverified] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("registered") === "1") setInfo("Check your email for a link to confirm your account, then log in.");
    else if (params.get("verified") === "1") setInfo("Your email is confirmed. Log in to set up Rollover.");
    else if (params.get("reset") === "1") setInfo("Your password is updated. Log in with the new one.");
    else if (params.get("expired") === "1") setInfo("You were logged out to keep your account safe. Log in again to carry on.");
    else if (params.get("error")) setError("That didn't work. Try again, or use your email and password.");
  }, []);

  const emailError = submitted && !email.trim() ? "Enter your email." : null;
  const passwordError = submitted && !password ? "Enter your password." : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    setInfo(null);
    setUnverified(null);
    if (!email.trim() || !password) return;
    setLoading(true);
    try {
      // Check first so an unconfirmed email gets a helpful message, not a generic one.
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 403 && typeof data.detail === "string" && data.detail.includes("verify")) {
          setUnverified(email.trim());
        } else {
          setError("That email and password don't match. Check them and try again.");
        }
        return;
      }
      const result = await signIn("credentials", { email: email.trim(), password, redirect: false });
      if (result?.error) {
        setError("That email and password don't match. Check them and try again.");
        return;
      }
      rememberDevice(keep);
      window.location.href = "/welcome";
    } catch {
      setError("We couldn't reach Rollover. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    rememberDevice(keep);
    document.cookie = "marketing_consent=false; path=/; max-age=3600; samesite=lax";
    // The page says continuing means agreeing to the Terms; a new Google account records it.
    document.cookie = "terms_accepted=true; path=/; max-age=3600; samesite=lax";
    await signIn("google", { callbackUrl: "/welcome" });
  }

  async function resend() {
    if (!unverified) return;
    await fetch(`${API_BASE}/auth/resend-verification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: unverified }),
    }).catch(() => null);
    setResent(true);
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      headline="Your week is ready when you are."
      intro="Check in, see what changed, and you're done for the week."
      art={<LogInScene />}
    >
      <AuthToggle active="login" />
      <AuthHeading title="Welcome back" />

      {info && <Notice tone="info">{info}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {unverified && (
        <Notice tone="info">
          Confirm your email first: we sent a link to {unverified}.{" "}
          <button type="button" onClick={resend} disabled={resent} className="font-medium underline underline-offset-4 disabled:no-underline disabled:opacity-60">
            {resent ? "Sent again" : "Send it again"}
          </button>
        </Notice>
      )}

      <GoogleButton label="Log in with Google" loading={googleLoading} onClick={handleGoogle} />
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
          aside={
            <Link href="/auth/forgot-password" className="text-body-sm text-ink-muted underline underline-offset-4 hover:text-ink">
              Forgot password?
            </Link>
          }
          placeholder="Your password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          error={passwordError}
        />
        <CheckRow checked={keep} onChange={setKeep}>
          Keep me logged in on this device
        </CheckRow>
        <SubmitButton loading={loading}>
          Log in
          <ArrowRight className="size-5" aria-hidden="true" />
        </SubmitButton>
      </form>
      <p className="mt-4 text-center text-[13px] leading-5 text-ink-muted">
        By continuing, you agree to our{" "}
        <Link href="/terms" target="_blank" className="underline underline-offset-4 hover:text-ink">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" target="_blank" className="underline underline-offset-4 hover:text-ink">
          Privacy policy
        </Link>
        .
      </p>
      <p className="mt-3 text-center text-body-sm text-ink-muted">
        New to Rollover?{" "}
        <Link href="/auth/register" className="font-medium text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
