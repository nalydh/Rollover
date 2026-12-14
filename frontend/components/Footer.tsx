import Link from "next/link";
import { Wordmark } from "@/components/ui/wordmark";

/*
Footer, matching the Rollover website design: the wordmark, a short row of
links and the "not financial advice" line, on the canvas ground.
*/
const LINKS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Analytics", href: "/analytics" },
  { label: "About", href: "/about" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-canvas">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 pb-12 pt-6 text-body-sm text-ink-muted">
        <Link href="/" aria-label="Rollover home" className="flex">
          <Wordmark className="text-[24px]" />
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-4">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-ink-muted hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="m-0">&copy; {year} Rollover. Not financial advice.</p>
      </div>
    </footer>
  );
}
