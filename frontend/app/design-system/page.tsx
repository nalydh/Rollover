import { notFound } from "next/navigation";
import type { Metadata } from "next";
import DesignSystemPreview from "./DesignSystemPreview";

/*
A development-only page that shows the Rollover components and their states,
so the design system can be reviewed in the real app. Production builds
answer 404.
*/
export const metadata: Metadata = {
  title: "Components",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DesignSystemPreview />;
}
