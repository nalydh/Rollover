"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { passwordValid } from "@/components/PasswordStrength";
import { API_BASE, AuthHeading, AuthShell, LogInScene, Notice, PasswordField, SubmitButton } from "../components/AuthShell";

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordError = submitted && !passwordValid(password) ? "Use at least 8 characters, with a capital letter and a number." : null;
  const confirmError = submitted && password !== confirm ? "These two don't match yet." : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (!passwordValid(password) || password !== confirm) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(typeof data.detail === "string" ? `${data.detail}. You can ask for a new link.` : "That didn't work. You can ask for a new link.");
        return;
      }
      router.push("/auth/signin?reset=1");
    } catch {
      setError("We couldn't reach Rollover. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <>
        <AuthHeading title="This link isn't complete" sub="Use the button in your email, or ask for a new link." />
        <Link href="/auth/forgot-password" className="font-medium text-ink underline underline-offset-4">
          Send a new link
        </Link>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="Choose a new password" sub="Then you'll log in with it." />
      {error && (
        <Notice tone="error">
          {error}{" "}
          <Link href="/auth/forgot-password" className="underline underline-offset-4">
            Send a new link
          </Link>
        </Notice>
      )}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <PasswordField
          label="New password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          error={passwordError}
          hint={<p className="pl-1 text-body-sm text-ink-muted">At least 8 characters, with a capital letter and a number.</p>}
        />
        <PasswordField
          label="Type it again"
          placeholder="Same password"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
          error={confirmError}
        />
        <SubmitButton loading={loading}>
          Save new password
          <ArrowRight className="size-5" aria-hidden="true" />
        </SubmitButton>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell eyebrow="Reset your password" headline="Back in a minute." intro="Choose a new password and you're done." art={<LogInScene />}>
      <Suspense fallback={<Loader2 className="size-6 animate-spin text-ink-muted" aria-hidden="true" />}>
        <ResetForm />
      </Suspense>
    </AuthShell>
  );
}
