"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, UserCircle2, LogOut, LogIn } from "lucide-react";
import { usePathname } from "next/navigation";
import { API_BASE } from "@/lib/api";
import { Wordmark } from "@/components/ui/wordmark";
import { StreakBadge } from "@/components/ui/streak-badge";

const navLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Collection", href: "/collection" },
  { label: "Analytics", href: "/analytics" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [streak, setStreak] = useState<number | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = status === "authenticated";

  // Fetch streak when authenticated (requires Bearer token)
  useEffect(() => {
    if (!isAuthenticated || !session) return;
    const token: string | undefined = session.accessToken;
    if (!token) return;

    function fetchStreak() {
      fetch(`${API_BASE}/snapshots/streak`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((data) => setStreak(data.streak ?? 0))
        .catch(() => setStreak(0));
    }

    fetchStreak();

    // Listen for manual refetch triggers
    window.addEventListener("streak-updated", fetchStreak);
    return () => window.removeEventListener("streak-updated", fetchStreak);
  }, [isAuthenticated, session]);

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
      <div className="mx-auto flex h-[65px] max-w-[1200px] items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" aria-label="Rollover home" className="flex items-center">
          <Wordmark className="text-[26px]" />
        </Link>

        {/* Desktop nav links */}
        <div className="hidden items-center gap-1 font-display font-medium md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-2.5 text-ink transition-colors hover:bg-surface-sunken ${pathname.startsWith(link.href) ? "bg-surface" : ""}`}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* ── Unauthenticated: Sign In button ── */}
          {status !== "loading" && !isAuthenticated && (
            <Link
              href="/auth/signin"
              className="hidden md:flex items-center rounded-full bg-action px-[22px] py-3 font-display font-medium text-on-action transition-colors hover:bg-action-hover"
            >
              Log in
            </Link>
          )}

          {/* ── Authenticated: Streak & Profile ── */}
          {isAuthenticated && (
            <div className="flex items-center gap-3 relative" ref={profileRef}>
              
              {/* Gamified Streak Badge */}
              <div className="hidden md:flex">
                {streak === null ? (
                  <span className="inline-flex h-9 items-center rounded-full bg-surface-sunken px-3 text-body-sm text-ink-muted">
                    Loading streak…
                  </span>
                ) : (
                  <StreakBadge weeks={streak} compact className="bg-surface" />
                )}
              </div>

              <button
                id="navbar-profile-button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                className="flex size-11 items-center justify-center rounded-full bg-surface text-ink transition-colors hover:bg-surface-sunken"
              >
                <UserCircle2 className="h-5 w-5" />
              </button>

              {/* Dropdown */}
              {profileOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 rounded-[20px] bg-surface py-1 shadow-pop animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                  {/* User info */}
                  <div className="px-4 py-3 border-b border-line">
                    <p className="text-caption text-ink-muted uppercase tracking-wider mb-1">
                      Signed in as
                    </p>
                    <p
                      id="navbar-user-email"
                      className="text-sm font-semibold text-ink truncate"
                    >
                      {session?.user?.email ?? "—"}
                    </p>
                  </div>

                  {/* Sign out */}
                  <div className="px-2 py-1.5">
                    <button
                      id="navbar-signout-button"
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="w-full flex items-center gap-2.5 rounded-full px-3 py-2 text-sm font-medium text-ink hover:text-loss hover:bg-loss-soft transition-colors duration-150"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-sunken md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-line bg-canvas px-6 pb-4 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-full px-4 py-3 font-display font-medium text-ink transition-colors hover:bg-surface-sunken"
            >
              {link.label}
            </Link>
          ))}

          {/* Mobile auth */}
          {!isAuthenticated && status !== "loading" && (
            <Link
              href="/auth/signin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-full px-4 py-3 font-display font-medium text-ink hover:bg-surface-sunken transition-colors"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </Link>
          )}

          {isAuthenticated && (
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="mt-2 w-full flex items-center gap-2 rounded-full px-4 py-3 font-display font-medium text-ink hover:text-loss hover:bg-loss-soft transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
