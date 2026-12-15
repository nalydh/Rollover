"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { Wordmark } from "@/components/ui/wordmark";
import { Avatar, type AvatarConfig } from "@/components/avatar/Avatar";
import { cn } from "@/lib/utils";

/*
Rollover sign up and log in (design: two panels). A black brand panel on the
left with a headline and a small collectible-card scene, the form on the
right. Calm copy; errors only appear after the user submits.
*/

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export function AuthShell({
  eyebrow,
  headline,
  intro,
  art,
  children,
}: {
  eyebrow: string;
  headline: React.ReactNode;
  intro: string;
  art?: React.ReactNode;
  children: React.ReactNode;
}) {
  /*
  Sized to fit a laptop screen at 100% zoom (1366x768 and up) without
  scrolling: the shell is locked to the viewport height on desktop, the
  card scene scales with the space left, and only the form panel scrolls
  if a very short window needs it. No site navbar or footer here (the usual
  pattern for auth pages): a Back link, the logo and a slim legal line.
  */
  return (
    <div className="min-h-dvh bg-canvas lg:h-dvh lg:p-3">
      <div className="grid min-h-dvh lg:h-full lg:min-h-0 lg:grid-cols-[1fr_1.05fr] lg:gap-3">
        <aside className="relative hidden min-h-0 flex-col overflow-hidden rounded-shell bg-night px-10 py-8 text-on-night lg:flex xl:px-12 xl:py-10">
          <Link href="/" aria-label="Rollover home" className="w-fit">
            <Wordmark tone="night" className="text-[26px]" />
          </Link>
          <p className="mt-8 font-mono text-[12px] uppercase tracking-[0.14em] text-lime tall:mt-12">{eyebrow}</p>
          <h1 className="mt-3 max-w-xl font-display text-[36px] font-bold leading-[40px] tracking-[-0.035em] xl:text-[40px] xl:leading-[44px] tall:text-[48px] tall:leading-[52px]">
            {headline}
          </h1>
          <p className="mt-3 max-w-lg text-body-sm text-on-night-muted xl:text-body">{intro}</p>
          <div className="relative min-h-0 flex-1">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="origin-center scale-[0.56] xl:scale-[0.62] tall:scale-[0.78] taller:scale-90">{art}</div>
            </div>
          </div>
          <p className="max-w-xl text-[13px] leading-5 text-on-night-muted">
            No bank logins, ever. You type your own balances once a week. General information, not personal financial advice.
          </p>
        </aside>

        <main className="flex min-h-dvh flex-col bg-surface px-5 py-4 sm:px-8 lg:min-h-0 lg:overflow-y-auto lg:rounded-shell lg:px-12 lg:py-4">
          <header className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-full pl-2 pr-4 font-display text-[15px] font-medium text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to home
            </Link>
            <Link href="/" aria-label="Rollover home" className="lg:hidden">
              <Wordmark className="text-[22px]" />
            </Link>
          </header>
          <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-6 lg:py-3">{children}</div>
          <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px] text-ink-muted">
            <span>&copy; {new Date().getFullYear()} Rollover</span>
            <Link href="/terms" className="hover:text-ink hover:underline hover:underline-offset-4">Terms</Link>
            <Link href="/privacy" className="hover:text-ink hover:underline hover:underline-offset-4">Privacy</Link>
          </footer>
        </main>
      </div>
    </div>
  );
}

export function AuthToggle({ active }: { active: "signup" | "login" }) {
  const item = (key: "signup" | "login", href: string, label: string) => (
    <Link
      href={href}
      aria-current={active === key ? "page" : undefined}
      className={cn(
        "flex h-10 flex-1 items-center justify-center rounded-full font-display text-[15px] font-medium transition-colors",
        active === key ? "bg-action text-on-action" : "text-ink hover:bg-surface"
      )}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Sign up or log in" className="mb-5 flex gap-1 rounded-full bg-surface-sunken p-1">
      {item("signup", "/auth/register", "Sign up")}
      {item("login", "/auth/signin", "Log in")}
    </nav>
  );
}

export function AuthHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4 tall:mb-5">
      <h2 className="font-display text-[30px] font-bold leading-[34px] tall:text-[34px] tall:leading-[38px] tracking-[-0.03em] text-ink">{title}</h2>
      {sub && <p className="mt-1.5 text-body-sm text-ink-muted">{sub}</p>}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export function GoogleButton({ label, loading, onClick }: { label: string; loading: boolean; onClick: () => void }) {
  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-control-edge bg-surface font-display text-[16px] font-medium text-ink transition-colors hover:bg-surface-sunken disabled:opacity-45"
      >
        {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <GoogleIcon />}
        {label}
      </button>
      <div className="my-4 flex items-center gap-4 text-body-sm text-ink-muted">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>
    </>
  );
}

export function TextField({
  label,
  aside,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; aside?: React.ReactNode; error?: string | null }) {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-body-sm font-medium text-ink">
          {label}
        </label>
        {aside}
      </div>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-12 w-full rounded-full border border-control-edge bg-surface-sunken px-5 text-[16px] text-ink placeholder:text-ink-muted focus-visible:border-focus focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-focus aria-[invalid=true]:border-loss"
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="pl-1 text-body-sm text-loss">
          {error}
        </p>
      )}
    </div>
  );
}

export function PasswordField({
  label,
  aside,
  hint,
  error,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  aside?: React.ReactNode;
  hint?: React.ReactNode;
  error?: string | null;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete: string;
}) {
  const id = React.useId();
  const [show, setShow] = React.useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-body-sm font-medium text-ink">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-hint`}
          className="h-12 w-full rounded-full border border-control-edge bg-surface-sunken pl-5 pr-28 text-[16px] text-ink placeholder:text-ink-muted focus-visible:border-focus focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-focus aria-[invalid=true]:border-loss"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="absolute right-1.5 top-1/2 inline-flex h-9 -translate-y-1/2 items-center gap-1.5 rounded-full bg-surface px-3.5 font-display text-[14px] font-medium text-ink hover:bg-canvas"
        >
          {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          {show ? "Hide" : "Show"}
        </button>
      </div>
      <div id={`${id}-hint`}>
        {error ? <p className="pl-1 text-body-sm text-loss">{error}</p> : hint}
      </div>
    </div>
  );
}

export function CheckRow({
  checked,
  onChange,
  children,
  error,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-body-sm text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={error ? true : undefined}
        className={cn("mt-px size-5 shrink-0 rounded-md accent-[#1c1c1c]", error && "outline outline-2 outline-loss")}
      />
      <span>{children}</span>
    </label>
  );
}

export function SubmitButton({ loading, children, disabled }: { loading: boolean; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-action font-display text-[17px] font-medium text-on-action transition-colors hover:bg-action-hover disabled:opacity-45"
    >
      {loading && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Notice({ tone, children }: { tone: "info" | "error"; children: React.ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "mb-4 rounded-[20px] px-5 py-3 text-body-sm",
        tone === "error" ? "bg-loss-soft text-loss" : "bg-surface-sunken text-ink"
      )}
    >
      {children}
    </div>
  );
}

/* ── Left-panel scenes ─────────────────────────────────────────────── */

const SAMPLE_AVATAR: AvatarConfig = {
  body: "male",
  skin: "s4",
  hair: "buzz",
  hair_colour: "black",
  blush: false,
  accessory: "none",
};

function MemberCard({ number, name, meta }: { number: string; name: string; meta: string }) {
  return (
    <div className="w-[300px] -rotate-6 rounded-[32px] bg-lavender p-5 text-on-lavender shadow-pop">
      <p className="font-mono text-[13px] tracking-[0.08em]">No. {number}</p>
      <div className="mt-3 overflow-hidden rounded-[24px] ring-[3px] ring-surface">
        <Avatar config={SAMPLE_AVATAR} background="#d4f36b" shirt="#d4f36b" className="block h-auto w-full" />
      </div>
      <p className="mt-4 font-display text-[22px] font-semibold">{name}</p>
      <p className="font-mono text-[12px] uppercase tracking-[0.1em] opacity-70">{meta}</p>
      <span className="mt-3 block h-1.5 w-full rounded-full bg-ink/15" aria-hidden="true">
        <span className="block h-full w-1/5 rounded-full bg-ink" />
      </span>
    </div>
  );
}

function Floating({ className, children }: { className: string; children: React.ReactNode }) {
  return <div className={cn("absolute rounded-[28px] p-6 shadow-pop", className)}>{children}</div>;
}

export function SignUpScene({ memberNo }: { memberNo: string }) {
  return (
    <div className="relative h-[460px] w-[520px]" aria-hidden="true">
      <div className="absolute left-6 top-16">
        <MemberCard number={memberNo} name="You" meta="Level 1 · your card" />
      </div>
      <Floating className="right-0 top-0 w-[290px] rotate-3 bg-surface text-ink">
        <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink-muted">Cash you can use</p>
        <p className="mt-2 font-display text-[38px] font-semibold leading-none">4.3 weeks</p>
        <p className="mt-2 text-body-sm text-ink-muted">of spending covered. The kind of thing your first check-ins show you.</p>
      </Floating>
      <Floating className="bottom-4 right-6 w-[260px] -rotate-2 bg-lime text-on-lime">
        <p className="font-mono text-[12px] uppercase tracking-[0.12em]">Your number</p>
        <p className="mt-2 font-display text-[20px] font-medium leading-6">Join now and you're member No. {memberNo}.</p>
      </Floating>
    </div>
  );
}

export function LogInScene() {
  return (
    <div className="relative h-[460px] w-[520px]" aria-hidden="true">
      <div className="absolute left-6 top-16">
        <MemberCard number="0388" name="Sam" meta="Level 3 · 9-week streak" />
      </div>
      <Floating className="right-0 top-0 w-[290px] rotate-3 bg-surface text-ink">
        <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink-muted">Next check-in</p>
        <p className="mt-2 font-display text-[38px] font-semibold leading-none">Sunday</p>
        <p className="mt-2 text-body-sm text-ink-muted">Your usual time is 6:00 pm. Early is fine too.</p>
      </Floating>
      <Floating className="bottom-4 right-6 w-[260px] -rotate-2 bg-lime text-on-lime">
        <p className="font-mono text-[12px] uppercase tracking-[0.12em]">Market</p>
        <p className="mt-2 font-display text-[20px] font-medium leading-6">New stock lands with your next check-in.</p>
      </Floating>
    </div>
  );
}

/** "1284" → "1,284" */
export function formatMemberNo(n: number | null): string {
  return n ? n.toLocaleString("en-AU") : "—";
}
