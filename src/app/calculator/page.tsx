import type { Metadata } from "next";
import { Radar } from "lucide-react";
import { AnalyticsEvent } from "@/components/AnalyticsEvent";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SpendCalculator } from "@/components/SpendCalculator";

export const metadata: Metadata = {
  title: "AI subscription cost calculator",
  description:
    "Calculate monthly and annual AI tool spend, review overlaps, and export a local cut list.",
};

export default function CalculatorPage() {
  return (
    <main className="min-h-screen bg-[#f5f6f3] text-[#181b18]">
      <AnalyticsEvent name="calculator_opened" />
      <SiteHeader />
      <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="flex items-center gap-2 text-sm font-bold uppercase text-[#d15132]">
          <Radar aria-hidden="true" size={17} />
          Local MVP calculator
        </p>
        <h1 className="mt-3 max-w-4xl text-4xl font-semibold leading-tight sm:text-5xl">
          See what your AI stack costs before the next billing cycle.
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-[#5c655b]">
          Add each subscription, its billing cycle, and how often you use it. All
          calculations run in this browser and use USD.
        </p>

        <SpendCalculator />
      </section>
      <div className="mt-12 border-t border-[#d7dcd5] bg-white py-7">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-5 text-sm text-[#697267] sm:flex-row sm:justify-between sm:px-8">
          <p>Calculator data stays in this browser.</p>
          <p>No account, payment, email, or external AI API connected.</p>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
