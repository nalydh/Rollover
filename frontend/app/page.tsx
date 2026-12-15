import type { Metadata } from "next";
import LandingPage from "./LandingPage";

export const metadata: Metadata = {
  title: { absolute: "Rollover: five minutes a week, know where your money went" },
  description:
    "The weekly money check-in for students and young adults. Type in your balances once a week and Rollover works out what you spent, what you saved and how long your money will last. No bank sync.",
};

export default function Home() {
  return <LandingPage />;
}
