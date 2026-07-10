import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  ChartNoAxesCombined,
  Check,
  CircleDollarSign,
  Layers3,
  ListChecks,
  Radar,
} from "lucide-react";
import { AnalyticsEvent } from "@/components/AnalyticsEvent";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const exampleStack = [
  ["ChatGPT Plus", 20],
  ["Claude Pro", 20],
  ["Cursor Pro", 20],
  ["Midjourney", 30],
  ["Runway", 35],
  ["ElevenLabs", 22],
  ["Zapier", 20],
] as const;

const features = [
  {
    title: "Track monthly AI spend",
    description: "Turn separate subscription prices into one reliable total.",
    icon: CircleDollarSign,
  },
  {
    title: "Detect overlapping tools",
    description: "Flag categories where several products may cover similar jobs.",
    icon: Layers3,
  },
  {
    title: "Organize costs by category",
    description: "See where chat, coding, media, automation, and hosting add up.",
    icon: ChartNoAxesCombined,
  },
  {
    title: "Generate a cut list",
    description: "Review practical suggestions based on the usage status you enter.",
    icon: ListChecks,
  },
];

const plans = [
  {
    name: "Free",
    badge: "Available in this MVP",
    description: "Track up to 5 subscriptions",
  },
  {
    name: "Solo",
    badge: "Coming Soon",
    description: "Unlimited subscriptions and monthly reports",
  },
  {
    name: "AI Stack Audit",
    badge: "Research intake open",
    description: "The full human-reviewed audit is still coming soon",
  },
];

const exampleScenarios = [
  {
    name: "Solo AI Creator",
    stackSize: "6 tools",
    spend: "$142/month estimated",
    problem: "Overlapping image and video tools",
    result: "Cut list",
  },
  {
    name: "Indie Hacker",
    stackSize: "8 tools",
    spend: "$187/month estimated",
    problem: "Costs spread across product work",
    result: "Monthly and annual cost",
  },
  {
    name: "Small AI Team",
    stackSize: "14 tools",
    spend: "$460/month estimated",
    problem: "Separate purchases and duplicate capabilities",
    result: "Duplicate tool detection",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f6f3] text-[#181b18]">
      <AnalyticsEvent name="landing_viewed" />
      <SiteHeader />

      <section className="relative h-[calc(100svh-7rem)] min-h-[590px] max-h-[760px] overflow-hidden border-b border-white/10 bg-[#101310] text-white">
        <div className="pointer-events-none absolute top-1/2 right-[-190px] hidden size-[680px] -translate-y-1/2 lg:block">
          {["size-[680px]", "size-[510px]", "size-[340px]", "size-[170px]"].map(
            (size) => (
              <div
                key={size}
                className={`absolute top-1/2 left-1/2 ${size} -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#60705f]/45`}
              />
            ),
          )}
          <div className="absolute top-1/2 left-0 h-px w-full bg-[#60705f]/45" />
          <div className="absolute top-0 left-1/2 h-full w-px bg-[#60705f]/45" />
          <div className="absolute top-[22%] left-[27%] size-3 rounded-sm bg-[#d5ff64] shadow-[0_0_24px_#d5ff64]" />
          <div className="absolute right-[22%] bottom-[31%] size-2 rounded-sm bg-[#ff8666] shadow-[0_0_20px_#ff8666]" />
        </div>

        <div className="relative mx-auto flex h-full w-full max-w-7xl items-center px-5 py-14 sm:px-8">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 text-sm font-bold uppercase text-[#d5ff64]">
              <Radar aria-hidden="true" size={17} />
              AI Spend Radar
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] text-white sm:text-6xl lg:text-7xl">
              Track your AI tool subscriptions before they eat your profit.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-[#c7cec5] sm:text-xl sm:leading-8">
              See your monthly AI stack cost, detect overlapping subscriptions
              and generate a practical cut list.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/calculator"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#d5ff64] px-5 text-sm font-bold text-[#181b18] transition hover:bg-[#c4ee50]"
              >
                <Calculator aria-hidden="true" size={18} />
                Calculate My AI Spend
              </Link>
              <Link
                href="#example"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/35 bg-[#101310] px-5 text-sm font-bold text-white transition hover:border-white/60"
              >
                View Example
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#9fa89d]">
              <Check aria-hidden="true" size={15} />
              No sign-up · Data stays in your browser
            </p>
          </div>

          <div className="absolute right-24 bottom-14 hidden text-right xl:block">
            <p className="font-mono text-xs font-bold uppercase text-[#9fa89d]">
              Example stack
            </p>
            <p className="mt-1 text-5xl font-semibold text-white">$167</p>
            <p className="mt-1 text-sm font-semibold text-[#d5ff64]">per month</p>
          </div>
        </div>
      </section>

      <section id="example" className="border-b border-[#d7dcd5] bg-white py-20">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
          <div>
            <p className="text-sm font-bold uppercase text-[#d15132]">
              Example, not customer data
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
              Seven tools can quietly become a $2,004 annual bill.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#5c655b]">
              The first useful step is simply seeing every recurring AI cost in
              one place.
            </p>
            <div className="mt-8 flex gap-8 border-y border-[#d7dcd5] py-5">
              <div>
                <p className="text-2xl font-bold">$167</p>
                <p className="mt-1 text-sm text-[#697267]">per month</p>
              </div>
              <div className="border-l border-[#d7dcd5] pl-8">
                <p className="text-2xl font-bold">$2,004</p>
                <p className="mt-1 text-sm text-[#697267]">per year</p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#cfd5cd]">
            <div className="flex items-center justify-between bg-[#f0f2ee] px-4 py-3 text-xs font-bold uppercase text-[#697267]">
              <span>Tool</span>
              <span>Monthly cost</span>
            </div>
            {exampleStack.map(([tool, cost]) => (
              <div
                key={tool}
                className="flex items-center justify-between border-t border-[#d7dcd5] px-4 py-3 text-sm"
              >
                <span className="font-semibold">{tool}</span>
                <span className="font-mono font-bold">${cost}</span>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-[#181b18] bg-[#181b18] px-4 py-4 text-sm text-white">
              <span className="font-bold">Example total</span>
              <span className="font-mono font-bold text-[#d5ff64]">$167/month</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <p className="text-sm font-bold uppercase text-[#d15132]">One clear view</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
            Know what you pay, then decide what deserves to stay.
          </h2>
          <div className="mt-10 grid border-y border-[#d7dcd5] md:grid-cols-2 lg:grid-cols-4">
            {features.map(({ title, description, icon: Icon }, index) => (
              <article
                key={title}
                className={`py-7 md:px-6 ${
                  index > 0 ? "border-t border-[#d7dcd5] md:border-t-0 md:border-l" : ""
                } ${index === 2 ? "md:border-l-0 lg:border-l" : ""}`}
              >
                <Icon aria-hidden="true" size={21} className="text-[#496120]" />
                <h3 className="mt-8 text-lg font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#5c655b]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#d7dcd5] bg-[#101310] py-20 text-white">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <p className="text-sm font-bold uppercase text-[#d5ff64]">
            Example scenarios · Not customer stories
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
            Different stacks reveal different cost questions.
          </h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {exampleScenarios.map((scenario, index) => (
              <article
                key={scenario.name}
                className="rounded-lg border border-white/15 bg-[#181c18] p-6"
              >
                <p className="text-xs font-bold uppercase text-[#9fa89d]">
                  Example {index + 1}
                </p>
                <h3 className="mt-4 text-xl font-bold">{scenario.name}</h3>
                <dl className="mt-6 grid gap-4 text-sm">
                  <div>
                    <dt className="text-[#9fa89d]">Example stack size</dt>
                    <dd className="mt-1 font-semibold">{scenario.stackSize}</dd>
                  </div>
                  <div>
                    <dt className="text-[#9fa89d]">Estimated monthly spend</dt>
                    <dd className="mt-1 font-semibold text-[#d5ff64]">
                      {scenario.spend}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#9fa89d]">Primary problem</dt>
                    <dd className="mt-1 font-semibold">{scenario.problem}</dd>
                  </div>
                  <div>
                    <dt className="text-[#9fa89d]">Most useful result</dt>
                    <dd className="mt-1 font-semibold">{scenario.result}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#d7dcd5] bg-white py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase text-[#d15132]">Pricing preview</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Start with visibility. Pay only if the habit proves useful.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className="rounded-lg border border-[#cfd5cd] bg-[#fafbf8] p-6"
              >
                <p className="text-xs font-bold uppercase text-[#697267]">{plan.badge}</p>
                <h3 className="mt-5 text-2xl font-bold">{plan.name}</h3>
                <p className="mt-3 text-sm leading-6 text-[#5c655b]">{plan.description}</p>
              </article>
            ))}
          </div>
          <p className="mt-5 text-sm text-[#697267]">
            Pricing is a validation preview only. No payment flow is connected.
          </p>
        </div>
      </section>

      <section className="bg-[#d5ff64] py-16">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
            Find out what your AI stack really costs.
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/calculator"
              className="inline-flex h-12 w-fit shrink-0 items-center gap-2 rounded-md bg-[#181b18] px-5 text-sm font-bold text-white transition hover:bg-[#303630]"
            >
              Open the free calculator
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <Link
              href="/audit"
              className="inline-flex h-12 w-fit shrink-0 items-center gap-2 rounded-md border border-[#181b18] px-5 text-sm font-bold text-[#181b18] transition hover:bg-[#c4ee50]"
            >
              Start free audit research
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
