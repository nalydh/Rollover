"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";

// Routes where the Navbar and top padding should NOT appear.
// The landing page ("/") draws its own header from the Rollover website design.
const NAVBAR_EXCLUDED = ["/auth", "/welcome"];
const NAVBAR_EXCLUDED_EXACT = ["/"];

export default function ConditionalNav() {
  const pathname = usePathname();
  const isExcluded =
    NAVBAR_EXCLUDED_EXACT.includes(pathname) ||
    NAVBAR_EXCLUDED.some((prefix) => pathname.startsWith(prefix));

  if (isExcluded) return null;

  return (
    <>
      <Navbar />
      {/* Spacer div to push content below the fixed navbar */}
      <div className="h-[65px]" />
    </>
  );
}
