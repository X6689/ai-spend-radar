"use client";

import { ArrowLeft, CheckCircle2, LoaderCircle } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { FallbackActions } from "@/components/FallbackActions";
import { trackEvent } from "@/lib/analytics";
import { submitAudit } from "@/lib/feedback";
import {
  buildCutList,
  detectOverlaps,
  monthlyEquivalent,
  SUBSCRIPTIONS_STORAGE_KEY,
  type Subscription,
} from "@/lib/spend";

const roles = [
  "Indie hacker",
  "AI creator",
  "Freelancer",
  "Solo founder",
  "Small team",
  "Agency",
  "Other",
];

const problems = [
  "Too many tools",
  "Duplicate capabilities",
  "Forgotten renewals",
  "Hard to assign costs to projects",
  "Unsure what to cancel",
  "Team members buying separate tools",
  "Other",
];

const results = [
  "Total monthly cost",
  "Annual cost",
  "Duplicate tool detection",
  "Cut list",
  "Project profitability",
  "Renewal reminders",
  "Alternative tools",
];

type FormStatus = "idle" | "submitting" | "success" | "fallback" | "error";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function formatAudit(data: Record<string, string | boolean>) {
  return [
    "AI Spend Radar Free Audit Research Request",
    "",
    `Name or nickname: ${data.name}`,
    `Email: ${data.email}`,
    `Role: ${data.role}`,
    `Number of AI subscriptions: ${data.subscriptionCount}`,
    `Estimated monthly AI spend: $${data.monthlySpend}`,
    `Main use case: ${data.useCase}`,
    `Biggest subscription problem: ${data.problem}`,
    `Most important result: ${data.result}`,
    `Optional tool list: ${data.toolList || "Not provided"}`,
    `Permission to contact: ${data.permissionToContact ? "Yes" : "No"}`,
    "",
    "This is an early product-research request, not a paid audit order.",
  ].join("\n");
}

function calculatorSummary(fallbackMonthly: number) {
  try {
    const stored = window.localStorage.getItem(SUBSCRIPTIONS_STORAGE_KEY);
    const subscriptions = stored ? (JSON.parse(stored) as unknown) : [];

    if (Array.isArray(subscriptions) && subscriptions.length > 0) {
      const valid = subscriptions as Subscription[];
      const overlaps = detectOverlaps(valid);
      const cutList = buildCutList(valid, overlaps);
      const monthlyTotal = valid.reduce(
        (total, subscription) => total + monthlyEquivalent(subscription),
        0,
      );
      const potentialSavings = cutList.reduce(
        (total, item) => total + item.potentialSavings,
        0,
      );

      return {
        monthlyTotal,
        annualTotal: monthlyTotal * 12,
        potentialSavings,
        overlapSummary:
          overlaps.length > 0
            ? overlaps
                .map(
                  (overlap) =>
                    `${overlap.group}: ${overlap.tools
                      .map((tool) => tool.toolName || "Unnamed tool")
                      .join(", ")}`,
                )
                .join("; ")
            : "No rule-based overlaps found in calculator data.",
        cutListSummary: cutList
          .map(
            (item) =>
              `${item.subscription.toolName || "Unnamed tool"}: ${item.recommendation}`,
          )
          .join("; "),
      };
    }
  } catch {
    // Use the high-level form estimate when local calculator data is unavailable.
  }

  return {
    monthlyTotal: fallbackMonthly,
    annualTotal: fallbackMonthly * 12,
    potentialSavings: 0,
    overlapSummary: "Not calculated; no saved calculator data was available.",
    cutListSummary: "Not calculated; no saved calculator data was available.",
  };
}

export function AuditForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [content, setContent] = useState("");
  const started = useRef(false);

  function markStarted() {
    if (!started.current) {
      started.current = true;
      trackEvent("audit_started");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const formData = new FormData(event.currentTarget);
    const data = {
      name: value(formData, "name"),
      email: value(formData, "email"),
      role: value(formData, "role"),
      subscriptionCount: value(formData, "subscriptionCount"),
      monthlySpend: value(formData, "monthlySpend"),
      useCase: value(formData, "useCase"),
      problem: value(formData, "problem"),
      result: value(formData, "result"),
      toolList: value(formData, "toolList"),
      permissionToContact: formData.get("permissionToContact") === "on",
    };
    const nextContent = formatAudit(data);
    const monthlySpend = Number(data.monthlySpend) || 0;
    const summary = calculatorSummary(monthlySpend);

    setContent(nextContent);
    setStatus("submitting");

    try {
      const response = await submitAudit({
        email: data.email,
        monthlyTotal: summary.monthlyTotal,
        annualTotal: summary.annualTotal,
        potentialSavings: summary.potentialSavings,
        overlapSummary: summary.overlapSummary,
        cutListSummary: summary.cutListSummary,
        notes: nextContent,
        createdAt: new Date().toISOString(),
        name: data.name,
        role: data.role,
        subscriptionCount: data.subscriptionCount,
        useCase: data.useCase,
        problem: data.problem,
        result: data.result,
        toolList: data.toolList,
        permissionToContact: data.permissionToContact,
      });
      setStatus(response.delivery === "endpoint" ? "success" : "fallback");
      trackEvent("audit_submitted", { delivery: response.delivery });
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-lg border border-[#bfd1ba] bg-[#eff6ec] p-6">
        <CheckCircle2 aria-hidden="true" size={28} className="text-[#315335]" />
        <h2 className="mt-4 text-xl font-bold">
          Audit request received. We&apos;ll review the summary and reply if it&apos;s a
          fit.
        </h2>
      </div>
    );
  }

  if (status === "fallback" || status === "error") {
    return (
      <div className="rounded-lg border border-[#e5b36b] bg-[#fff6e8] p-6">
        <h2 className="text-xl font-bold text-[#8a4a10]">
          {status === "fallback"
            ? "Your audit request is ready, but it has not been uploaded."
            : "The feedback endpoint could not receive this request."}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#6f5a40]">
          Use an email draft or copy the structured request. Nothing is sent
          without your next explicit action.
        </p>
        <FallbackActions content={content} />
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#8a4a10] hover:text-[#603309]"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Edit request
        </button>
      </div>
    );
  }

  const fieldClass =
    "h-11 min-w-0 rounded-md border border-[#bfc7bd] bg-white px-3 font-normal placeholder:text-[#9aa199] focus:border-[#4f6a28]";

  return (
    <form
      onSubmit={handleSubmit}
      onFocusCapture={markStarted}
      className="rounded-lg border border-[#cfd5cd] bg-white p-5 shadow-[0_12px_40px_rgb(24_27_24_/_8%)] sm:p-7"
    >
      <p className="text-xs font-bold uppercase text-[#a64029]">
        Fields marked * are required
      </p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="grid min-w-0 gap-2 text-sm font-bold">
          Name or nickname *
          <input name="name" required placeholder="Alex" className={fieldClass} />
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-bold">
          Email *
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="alex@example.com"
            className={fieldClass}
          />
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-bold">
          Role *
          <select name="role" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Select one
            </option>
            {roles.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </select>
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-bold">
          Number of AI subscriptions *
          <input
            name="subscriptionCount"
            type="number"
            min="0"
            max="1000"
            step="1"
            required
            placeholder="6"
            className={fieldClass}
          />
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-bold sm:col-span-2">
          Estimated monthly AI spend (USD) *
          <input
            name="monthlySpend"
            type="number"
            min="0"
            step="0.01"
            required
            placeholder="120.00"
            className={fieldClass}
          />
        </label>
      </div>
      <label className="mt-5 grid gap-2 text-sm font-bold">
        Main use case *
        <textarea
          name="useCase"
          required
          rows={3}
          placeholder="What work do these tools help you complete?"
          className="resize-y rounded-md border border-[#bfc7bd] p-3 font-normal placeholder:text-[#9aa199] focus:border-[#4f6a28]"
        />
      </label>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="grid min-w-0 gap-2 text-sm font-bold">
          Biggest subscription problem *
          <select name="problem" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Select one
            </option>
            {problems.map((problem) => (
              <option key={problem}>{problem}</option>
            ))}
          </select>
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-bold">
          Which result matters most? *
          <select name="result" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Select one
            </option>
            {results.map((result) => (
              <option key={result}>{result}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-5 grid gap-2 text-sm font-bold">
        Optional tool list
        <textarea
          name="toolList"
          rows={4}
          placeholder="Tool names only. Do not include passwords, invoices, or payment details."
          className="resize-y rounded-md border border-[#bfc7bd] p-3 font-normal placeholder:text-[#9aa199] focus:border-[#4f6a28]"
        />
      </label>
      <label className="mt-5 flex items-start gap-3 text-sm font-semibold text-[#5c655b]">
        <input
          name="permissionToContact"
          type="checkbox"
          className="mt-0.5 size-4 accent-[#4f6a28]"
        />
        Permission to contact me for one follow-up research conversation.
      </label>
      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#181b18] px-4 text-sm font-bold text-white transition hover:bg-[#303630] disabled:cursor-wait disabled:opacity-70"
      >
        {status === "submitting" ? (
          <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
        ) : null}
        {status === "submitting" ? "Submitting..." : "Submit research request"}
      </button>
      <p className="mt-4 text-xs leading-5 text-[#697267]">
        This high-level summary is stored only after you submit. If delivery fails,
        you can copy the audit request. Do not include sensitive credentials.
      </p>
    </form>
  );
}
