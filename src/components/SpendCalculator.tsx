"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Plus,
  Radar,
  ShieldCheck,
  Trash2,
  WalletCards,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  billingCycles,
  buildCutList,
  categories,
  costsByCategory,
  createCsv,
  detectOverlaps,
  exampleSubscriptions,
  formatUsd,
  monthlyEquivalent,
  SUBSCRIPTIONS_STORAGE_KEY,
  usageStatuses,
  type Subscription,
} from "@/lib/spend";
import { trackEvent } from "@/lib/analytics";
import { copyText } from "@/lib/feedback";

function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function emptySubscription(): Subscription {
  return {
    id: newId(),
    toolName: "",
    category: "Other",
    cost: 0,
    billingCycle: "Monthly",
    usageStatus: "Active",
    project: "",
  };
}

export function SpendCalculator() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">(
    "idle",
  );
  const [manualSummary, setManualSummary] = useState("");
  const lastOverlapSignature = useRef("");
  const cutListTracked = useRef(false);

  useEffect(() => {
    const restoreTask = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(SUBSCRIPTIONS_STORAGE_KEY);
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setSubscriptions(parsed as Subscription[]);
          }
        }
      } catch {
        window.localStorage.removeItem(SUBSCRIPTIONS_STORAGE_KEY);
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(restoreTask);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(
        SUBSCRIPTIONS_STORAGE_KEY,
        JSON.stringify(subscriptions),
      );
    }
  }, [hydrated, subscriptions]);

  const overlaps = useMemo(() => detectOverlaps(subscriptions), [subscriptions]);
  const cutList = useMemo(
    () => buildCutList(subscriptions, overlaps),
    [overlaps, subscriptions],
  );
  const categoryCosts = useMemo(
    () => costsByCategory(subscriptions),
    [subscriptions],
  );
  const totalMonthly = useMemo(
    () =>
      subscriptions.reduce(
        (total, subscription) => total + monthlyEquivalent(subscription),
        0,
      ),
    [subscriptions],
  );
  const potentialSavings = useMemo(
    () => cutList.reduce((total, item) => total + item.potentialSavings, 0),
    [cutList],
  );
  const mostExpensive = useMemo(
    () =>
      subscriptions.reduce<Subscription | null>((highest, subscription) => {
        if (!highest) return subscription;
        return monthlyEquivalent(subscription) > monthlyEquivalent(highest)
          ? subscription
          : highest;
      }, null),
    [subscriptions],
  );

  useEffect(() => {
    const signature = overlaps
      .map((overlap) => `${overlap.group}:${overlap.tools.length}`)
      .join("|");

    if (signature && signature !== lastOverlapSignature.current) {
      lastOverlapSignature.current = signature;
      trackEvent("overlap_detected", { categories: overlaps.length });
    }
  }, [overlaps]);

  useEffect(() => {
    if (cutList.length > 0 && !cutListTracked.current) {
      cutListTracked.current = true;
      trackEvent("cut_list_viewed", { items: cutList.length });
    }
    if (cutList.length === 0) {
      cutListTracked.current = false;
    }
  }, [cutList.length]);

  function updateSubscription(id: string, changes: Partial<Subscription>) {
    setSubscriptions((current) =>
      current.map((subscription) =>
        subscription.id === id ? { ...subscription, ...changes } : subscription,
      ),
    );
  }

  function addSubscription() {
    setSubscriptions((current) => [...current, emptySubscription()]);
    setConfirmClear(false);
    trackEvent("subscription_added");
  }

  function removeSubscription(id: string) {
    setSubscriptions((current) =>
      current.filter((subscription) => subscription.id !== id),
    );
    trackEvent("subscription_removed");
  }

  function loadExample() {
    setSubscriptions(
      exampleSubscriptions.map((subscription) => ({
        ...subscription,
        id: newId(),
      })),
    );
    setConfirmClear(false);
    trackEvent("example_stack_loaded", {
      subscriptions: exampleSubscriptions.length,
    });
  }

  function clearAll() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setSubscriptions([]);
    setConfirmClear(false);
    window.localStorage.removeItem(SUBSCRIPTIONS_STORAGE_KEY);
  }

  function exportCsv() {
    const csv = createCsv(subscriptions, cutList);
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ai-spend-radar.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    trackEvent("csv_exported", { subscriptions: subscriptions.length });
  }

  function buildSummary() {
    const overlapCategories = overlaps.length
      ? overlaps.map((overlap) => overlap.group).join(", ")
      : "None detected by the current rules";
    const topRecommendations = [...cutList]
      .filter((item) => item.potentialSavings > 0)
      .sort((a, b) => b.potentialSavings - a.potentialSavings)
      .slice(0, 3)
      .map(
        (item) =>
          `${item.subscription.toolName || "Unnamed tool"}: ${item.recommendation}`,
      );

    return [
      "AI Spend Radar Summary (estimate)",
      `${subscriptions.length} subscriptions`,
      `Monthly spend: ${formatUsd(totalMonthly)}`,
      `Annual spend: ${formatUsd(totalMonthly * 12)}`,
      `Potential monthly savings: ${formatUsd(potentialSavings)}`,
      `Possible overlap categories: ${overlapCategories}`,
      `Top recommendations: ${
        topRecommendations.length
          ? topRecommendations.join("; ")
          : "No immediate cut recommendation"
      }`,
      "",
      "Estimates based on user-entered information. No subscriptions are changed automatically.",
    ].join("\n");
  }

  async function handleCopySummary() {
    const summary = buildSummary();
    const copied = await copyText(summary);
    setManualSummary(summary);
    setCopyState(copied ? "copied" : "manual");
    trackEvent("summary_copied", { method: copied ? "clipboard" : "manual" });
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-56 items-center justify-center border-y border-[#d7dcd5] text-sm font-semibold text-[#697267]">
        Loading your saved stack...
      </div>
    );
  }

  const maxCategoryCost = Math.max(
    ...categoryCosts.map((item) => item.monthly),
    1,
  );

  return (
    <div className="mt-10 grid gap-8">
      <section aria-labelledby="spend-summary-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase text-[#d15132]">Live totals</p>
            <h2 id="spend-summary-title" className="mt-2 text-2xl font-bold">
              Your current AI stack
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              id="example"
              type="button"
              onClick={loadExample}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#bfc7bd] bg-white px-3 text-sm font-bold transition hover:border-[#7e897c]"
            >
              <WalletCards aria-hidden="true" size={16} />
              Load Example Stack
            </button>
            <button
              type="button"
              onClick={clearAll}
              disabled={subscriptions.length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#e3b9ae] bg-white px-3 text-sm font-bold text-[#a64029] transition hover:border-[#c76f59] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Trash2 aria-hidden="true" size={16} />
              {confirmClear ? "Confirm clear" : "Clear All"}
            </button>
          </div>
        </div>

        <div className="mt-5 grid overflow-hidden rounded-lg border border-[#cfd5cd] bg-white lg:grid-cols-3">
          {[
            {
              label: "Monthly AI spend",
              value: formatUsd(totalMonthly),
              description: "Your current monthly-equivalent subscription cost.",
            },
            {
              label: "Annualized spend",
              value: formatUsd(totalMonthly * 12),
              description: "Monthly-equivalent cost projected across 12 months.",
            },
            {
              label: "Potential monthly savings",
              value: formatUsd(potentialSavings),
              description:
                "An estimate based on tools marked Rarely Used, Not Used or potentially overlapping.",
            },
          ].map((item, index) => (
            <div
              key={item.label}
              className={`min-w-0 p-5 ${
                index > 0 ? "border-t border-[#d7dcd5] lg:border-t-0 lg:border-l" : ""
              }`}
            >
              <p className="text-xs font-bold uppercase text-[#697267]">{item.label}</p>
              <p className="mt-2 break-words text-2xl font-bold text-[#181b18]">
                {item.value}
              </p>
              <p className="mt-2 text-xs leading-5 text-[#697267]">{item.description}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm font-semibold text-[#697267]">
          {subscriptions.length} subscriptions · USD
        </p>
      </section>

      <div className="flex flex-col gap-4 rounded-lg border border-[#bfd1ba] bg-[#eff6ec] p-4 lg:flex-row lg:items-center lg:justify-between">
        <p className="flex items-start gap-2 text-sm font-semibold text-[#315335]">
          <ShieldCheck aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
          Your data stays in this browser for this MVP. Nothing is uploaded to a
          server.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleCopySummary}
            disabled={subscriptions.length === 0}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-[#9caf95] bg-white px-4 text-sm font-bold text-[#181b18] transition hover:border-[#657a5f] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {copyState === "copied" ? (
              <Check aria-hidden="true" size={16} />
            ) : (
              <Copy aria-hidden="true" size={16} />
            )}
            {copyState === "copied" ? "Summary copied" : "Copy Summary"}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={subscriptions.length === 0}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#181b18] px-4 text-sm font-bold text-white transition hover:bg-[#303630] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download aria-hidden="true" size={16} />
            Export CSV
          </button>
          <Link
            href="/audit"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#d5ff64] px-4 text-sm font-bold text-[#181b18] transition hover:bg-[#c4ee50]"
          >
            Start Free Audit
            <ExternalLink aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>

      {copyState === "manual" ? (
        <label className="grid gap-2 rounded-lg border border-[#e5b36b] bg-[#fff6e8] p-4 text-xs font-bold text-[#8a4a10]">
          Clipboard access is restricted. Select and copy this summary:
          <textarea
            readOnly
            value={manualSummary}
            onFocus={(event) => event.currentTarget.select()}
            rows={9}
            className="resize-y rounded-md border border-[#e5b36b] bg-white p-3 font-mono text-xs font-normal leading-5 text-[#181b18]"
          />
        </label>
      ) : null}

      <section aria-labelledby="subscriptions-title">
        <div className="flex items-end justify-between gap-4 border-b border-[#cfd5cd] pb-4">
          <div>
            <p className="text-sm font-bold uppercase text-[#d15132]">Subscriptions</p>
            <h2 id="subscriptions-title" className="mt-2 text-2xl font-bold">
              Add what you pay for
            </h2>
          </div>
          <button
            type="button"
            onClick={addSubscription}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-[#d5ff64] px-3 text-sm font-bold text-[#181b18] transition hover:bg-[#c4ee50]"
          >
            <Plus aria-hidden="true" size={16} />
            <span className="hidden sm:inline">Add subscription</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>

        {subscriptions.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-[#bfc7bd] bg-white px-5 py-12 text-center">
            <Radar aria-hidden="true" size={28} className="mx-auto text-[#697267]" />
            <h3 className="mt-4 text-lg font-bold">No subscriptions yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#697267]">
              Add your first tool or load the example stack to see the calculator
              in action.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4">
            {subscriptions.map((subscription, index) => (
              <article
                key={subscription.id}
                className="rounded-lg border border-[#cfd5cd] bg-white p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase text-[#697267]">
                      Subscription {index + 1}
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold text-[#456126]">
                      {formatUsd(monthlyEquivalent(subscription))} monthly equivalent
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSubscription(subscription.id)}
                    title={`Remove ${subscription.toolName || `subscription ${index + 1}`}`}
                    aria-label={`Remove ${subscription.toolName || `subscription ${index + 1}`}`}
                    className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[#e3b9ae] text-[#a64029] transition hover:bg-[#fff0ec]"
                  >
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="grid min-w-0 gap-2 text-sm font-bold">
                    Tool name
                    <input
                      value={subscription.toolName}
                      onChange={(event) =>
                        updateSubscription(subscription.id, {
                          toolName: event.target.value,
                        })
                      }
                      placeholder="e.g. ChatGPT Plus"
                      className="h-11 min-w-0 rounded-md border border-[#bfc7bd] px-3 font-normal placeholder:text-[#9aa199] focus:border-[#4f6a28]"
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-bold">
                    Category
                    <select
                      value={subscription.category}
                      onChange={(event) =>
                        updateSubscription(subscription.id, {
                          category: event.target.value as Subscription["category"],
                        })
                      }
                      className="h-11 min-w-0 rounded-md border border-[#bfc7bd] bg-white px-3 font-normal focus:border-[#4f6a28]"
                    >
                      {categories.map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                    </select>
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-bold">
                    Cost (USD)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={subscription.cost || ""}
                      onChange={(event) =>
                        updateSubscription(subscription.id, {
                          cost: Math.max(Number(event.target.value) || 0, 0),
                        })
                      }
                      placeholder="20.00"
                      className="h-11 min-w-0 rounded-md border border-[#bfc7bd] px-3 font-normal placeholder:text-[#9aa199] focus:border-[#4f6a28]"
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-bold">
                    Billing cycle
                    <select
                      value={subscription.billingCycle}
                      onChange={(event) =>
                        updateSubscription(subscription.id, {
                          billingCycle: event.target
                            .value as Subscription["billingCycle"],
                        })
                      }
                      className="h-11 min-w-0 rounded-md border border-[#bfc7bd] bg-white px-3 font-normal focus:border-[#4f6a28]"
                    >
                      {billingCycles.map((cycle) => (
                        <option key={cycle}>{cycle}</option>
                      ))}
                    </select>
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-bold">
                    Usage status
                    <select
                      value={subscription.usageStatus}
                      onChange={(event) =>
                        updateSubscription(subscription.id, {
                          usageStatus: event.target
                            .value as Subscription["usageStatus"],
                        })
                      }
                      className="h-11 min-w-0 rounded-md border border-[#bfc7bd] bg-white px-3 font-normal focus:border-[#4f6a28]"
                    >
                      {usageStatuses.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-bold">
                    Project or purpose
                    <input
                      value={subscription.project}
                      onChange={(event) =>
                        updateSubscription(subscription.id, {
                          project: event.target.value,
                        })
                      }
                      placeholder="e.g. Client content"
                      className="h-11 min-w-0 rounded-md border border-[#bfc7bd] px-3 font-normal placeholder:text-[#9aa199] focus:border-[#4f6a28]"
                    />
                  </label>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {subscriptions.length > 0 ? (
        <section>
          <p className="text-sm font-bold uppercase text-[#d15132]">Overlap radar</p>
          <h2 className="mt-2 text-2xl font-bold">Possible overlaps</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#697267]">
            Multiple tools may serve similar purposes. This does not automatically
            mean one should be cancelled.
          </p>
          {overlaps.length > 0 ? (
            <div className="mt-5 grid gap-3 lg:grid-cols-2">
              {overlaps.map((overlap) => (
                <div
                  key={overlap.group}
                  className="rounded-lg border border-[#e5b36b] bg-[#fff6e8] p-4"
                >
                  <p className="flex items-center gap-2 text-sm font-bold text-[#8a4a10]">
                    <AlertTriangle aria-hidden="true" size={17} />
                    Possible overlap detected · {overlap.group}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#6f5a40]">
                    {overlap.tools.map((tool) => tool.toolName).join(" + ")}. Review
                    actual usage before the next billing cycle.
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-[#bfd1ba] bg-[#eff6ec] p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-[#315335]">
                <Check aria-hidden="true" size={17} />
                No obvious rule-based overlap detected
              </p>
              <p className="mt-2 text-sm leading-6 text-[#536653]">
                This check only recognizes a small local list of common AI tools.
              </p>
            </div>
          )}
        </section>
      ) : null}

      {subscriptions.length > 0 ? (
        <section aria-labelledby="cut-list-title">
          <div className="flex flex-col gap-4 border-b border-[#cfd5cd] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase text-[#d15132]">Cut list</p>
              <h2 id="cut-list-title" className="mt-2 text-2xl font-bold">
                What to keep, compare, or review
              </h2>
            </div>
            <p className="max-w-md text-xs leading-5 text-[#697267] sm:text-right">
              Recommendations are estimates based on the information entered by the
              user.
            </p>
          </div>

          <div className="mt-5 hidden overflow-hidden rounded-lg border border-[#cfd5cd] bg-white md:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="bg-[#ecefea] text-xs uppercase text-[#697267]">
                <tr>
                  <th className="w-[19%] px-4 py-3">Tool</th>
                  <th className="w-[16%] px-4 py-3">Monthly</th>
                  <th className="w-[23%] px-4 py-3">Recommendation</th>
                  <th className="w-[27%] px-4 py-3">Reason</th>
                  <th className="w-[15%] px-4 py-3">Savings</th>
                </tr>
              </thead>
              <tbody>
                {cutList.map((item) => (
                  <tr key={item.subscription.id} className="border-t border-[#d7dcd5] align-top">
                    <td className="break-words px-4 py-4 font-bold">
                      {item.subscription.toolName || "Unnamed tool"}
                    </td>
                    <td className="px-4 py-4 font-mono">
                      {formatUsd(item.monthlyEquivalent)}
                    </td>
                    <td className="break-words px-4 py-4 font-semibold text-[#456126]">
                      {item.recommendation}
                    </td>
                    <td className="px-4 py-4 leading-6 text-[#5c655b]">{item.reason}</td>
                    <td className="px-4 py-4 font-mono font-bold">
                      {formatUsd(item.potentialSavings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 grid gap-3 md:hidden">
            {cutList.map((item) => (
              <article
                key={item.subscription.id}
                className="rounded-lg border border-[#cfd5cd] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words font-bold">
                      {item.subscription.toolName || "Unnamed tool"}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#456126]">
                      {item.recommendation}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-sm font-bold">
                    {formatUsd(item.monthlyEquivalent)}/mo
                  </p>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#5c655b]">{item.reason}</p>
                <p className="mt-3 text-xs font-bold uppercase text-[#697267]">
                  Potential savings: {formatUsd(item.potentialSavings)}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {subscriptions.length > 0 ? (
        <section className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <p className="text-sm font-bold uppercase text-[#d15132]">By category</p>
            <h2 className="mt-2 text-2xl font-bold">Monthly cost distribution</h2>
            <div className="mt-5 border-y border-[#cfd5cd]">
              {categoryCosts.map((item) => (
                <div
                  key={item.category}
                  className="border-b border-[#d7dcd5] py-3 last:border-b-0"
                >
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="font-semibold">{item.category}</span>
                    <span className="font-mono font-bold">
                      {formatUsd(item.monthly)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-sm bg-[#e0e4de]">
                    <div
                      className="h-full bg-[#667f2b]"
                      style={{ width: `${(item.monthly / maxCategoryCost) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-bold uppercase text-[#d15132]">
              Highest monthly equivalent
            </p>
            <h2 className="mt-2 text-2xl font-bold">Most expensive subscription</h2>
            <div className="mt-5 rounded-lg border border-[#cfd5cd] bg-white p-5">
              <p className="break-words text-lg font-bold">
                {mostExpensive?.toolName || "Unnamed tool"}
              </p>
              <p className="mt-2 text-3xl font-bold text-[#456126]">
                {formatUsd(
                  mostExpensive ? monthlyEquivalent(mostExpensive) : 0,
                )}
                <span className="text-sm font-semibold text-[#697267]"> / month</span>
              </p>
              <p className="mt-3 text-sm leading-6 text-[#697267]">
                Based on monthly-equivalent cost, including annual plans divided by
                12.
              </p>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
