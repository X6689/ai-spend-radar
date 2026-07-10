import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How the AI Spend Radar early MVP handles calculator and audit data.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f5f6f3] text-[#181b18]">
      <SiteHeader />
      <section className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-20">
        <p className="flex items-center gap-2 text-sm font-bold uppercase text-[#d15132]">
          <ShieldCheck aria-hidden="true" size={17} />
          Early MVP privacy
        </p>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">
          Your calculator stays local
        </h1>
        <p className="mt-5 text-base leading-7 text-[#5c655b]">
          This notice describes the current prototype only. It does not claim data
          integrations or security features that have not been built.
        </p>
        <div className="mt-10 border-t border-[#d7dcd5]">
          {[
            {
              title: "Calculator data",
              body: "Subscription entries stay in this browser using localStorage. When you explicitly submit an audit request, the form sends calculated totals plus overlap and cut-list summaries. Project notes and the full local subscription records are not uploaded.",
            },
            {
              title: "Audit research request",
              body: "The audit form asks for a high-level view only. Do not submit passwords, full card numbers, banking credentials, API keys, invoices, or other sensitive information.",
            },
            {
              title: "Recommendations",
              body: "All savings and cut-list recommendations are estimates based on user-entered information. AI Spend Radar does not automatically cancel or change subscriptions.",
            },
            {
              title: "Analytics status",
              body: "The MVP includes a lightweight event interface for development testing. No third-party analytics platform or hidden user profile is connected.",
            },
          ].map((item) => (
            <section key={item.title} className="border-b border-[#d7dcd5] py-6">
              <h2 className="text-lg font-bold">{item.title}</h2>
              <p className="mt-2 text-sm leading-7 text-[#5c655b]">{item.body}</p>
            </section>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
