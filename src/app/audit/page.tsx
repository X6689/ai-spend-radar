import type { Metadata } from "next";
import { Check, ShieldAlert } from "lucide-react";
import { AuditForm } from "@/components/AuditForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Get a free AI stack review",
  description: "Join early product research about AI subscription cost insights.",
};

export default function AuditPage() {
  return (
    <main className="min-h-screen bg-[#f5f6f3] text-[#181b18]">
      <SiteHeader />
      <section className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:py-20">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase text-[#d15132]">
            <ShieldAlert aria-hidden="true" size={17} />
            Product research · Early access
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            Get a free AI stack review
          </h1>
          <p className="mt-5 text-base leading-7 text-[#5c655b]">
            Share a high-level view of your AI subscriptions. We&apos;ll use it to
            understand which cost insights are most useful to founders and creators.
          </p>
          <ul className="mt-8 grid gap-3 text-sm font-semibold text-[#5c655b]">
            {[
              "No invoices or Gmail access required",
              "No bank or card connection",
              "No automatic subscription cancellation",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check aria-hidden="true" size={16} className="text-[#456126]" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-lg border border-[#e5b36b] bg-[#fff6e8] p-4 text-sm leading-6 text-[#6f5a40]">
            Do not submit passwords, full card numbers, banking credentials, API
            keys, invoices, or other sensitive information.
          </div>
        </div>
        <AuditForm />
      </section>
      <SiteFooter />
    </main>
  );
}
