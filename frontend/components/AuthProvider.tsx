"use client";

import { useEffect } from "react";
import { SessionProvider, signOut, useSession } from "next-auth/react";

/*
"Keep me logged in on this device". Unticked, the session ends when the
browser closes: a flag in localStorage says so, and a cookie without an
expiry (cleared when the browser closes) marks the current browser session.
*/
const FLAG = "rollover_session_only";
const COOKIE = "rollover_browser_session";

export function rememberDevice(keep: boolean) {
  try {
    if (keep) {
      localStorage.removeItem(FLAG);
    } else {
      localStorage.setItem(FLAG, "1");
      document.cookie = `${COOKIE}=1; path=/; samesite=lax`;
    }
  } catch {
    // Private mode or blocked storage: fall back to staying logged in.
  }
}

function SessionOnlyGuard() {
  const { status } = useSession();
  useEffect(() => {
    if (status !== "authenticated") return;
    try {
      const sessionOnly = localStorage.getItem(FLAG) === "1";
      const sameBrowserSession = document.cookie.split("; ").some((c) => c.startsWith(`${COOKIE}=`));
      if (sessionOnly && !sameBrowserSession) {
        localStorage.removeItem(FLAG);
        signOut({ callbackUrl: "/auth/signin" });
      }
    } catch {
      // Storage unavailable: nothing to enforce.
    }
  }, [status]);
  return null;
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SessionOnlyGuard />
      {children}
    </SessionProvider>
  );
}
