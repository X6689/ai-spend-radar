export const categories = [
  "AI Chat",
  "AI Coding",
  "AI Image",
  "AI Video",
  "AI Voice",
  "Automation",
  "Hosting & Infrastructure",
  "Domain & Email",
  "Analytics & SEO",
  "Other",
] as const;

export const billingCycles = ["Monthly", "Annual"] as const;
export const usageStatuses = [
  "Essential",
  "Active",
  "Rarely Used",
  "Not Used",
] as const;

export type Category = (typeof categories)[number];
export type BillingCycle = (typeof billingCycles)[number];
export type UsageStatus = (typeof usageStatuses)[number];

export type Subscription = {
  id: string;
  toolName: string;
  category: Category;
  cost: number;
  billingCycle: BillingCycle;
  usageStatus: UsageStatus;
  project: string;
};

export type Overlap = {
  group: string;
  tools: Subscription[];
};

export type CutListItem = {
  subscription: Subscription;
  monthlyEquivalent: number;
  recommendation: string;
  reason: string;
  potentialSavings: number;
};

export const SUBSCRIPTIONS_STORAGE_KEY = "ai-spend-radar-subscriptions-v1";

const overlapRuleGroups = [
  {
    group: "AI Chat",
    names: ["chatgpt", "claude", "gemini", "perplexity"],
  },
  {
    group: "AI Coding",
    names: ["cursor", "windsurf", "replit", "lovable", "claude code"],
  },
  {
    group: "AI Image",
    names: ["midjourney", "ideogram", "leonardo", "canva"],
  },
  {
    group: "AI Video",
    names: ["runway", "pika", "kling", "higgsfield"],
  },
  {
    group: "Automation",
    names: ["zapier", "make", "n8n"],
  },
] as const;

export const exampleSubscriptions: Subscription[] = [
  {
    id: "example-chatgpt",
    toolName: "ChatGPT Plus",
    category: "AI Chat",
    cost: 20,
    billingCycle: "Monthly",
    usageStatus: "Essential",
    project: "Research and writing",
  },
  {
    id: "example-claude",
    toolName: "Claude Pro",
    category: "AI Chat",
    cost: 20,
    billingCycle: "Monthly",
    usageStatus: "Active",
    project: "Long-form analysis",
  },
  {
    id: "example-cursor",
    toolName: "Cursor Pro",
    category: "AI Coding",
    cost: 20,
    billingCycle: "Monthly",
    usageStatus: "Essential",
    project: "Product development",
  },
  {
    id: "example-midjourney",
    toolName: "Midjourney",
    category: "AI Image",
    cost: 30,
    billingCycle: "Monthly",
    usageStatus: "Rarely Used",
    project: "Campaign concepts",
  },
  {
    id: "example-runway",
    toolName: "Runway",
    category: "AI Video",
    cost: 35,
    billingCycle: "Monthly",
    usageStatus: "Not Used",
    project: "Video experiments",
  },
  {
    id: "example-elevenlabs",
    toolName: "ElevenLabs",
    category: "AI Voice",
    cost: 22,
    billingCycle: "Monthly",
    usageStatus: "Active",
    project: "Voiceovers",
  },
  {
    id: "example-zapier",
    toolName: "Zapier",
    category: "Automation",
    cost: 20,
    billingCycle: "Monthly",
    usageStatus: "Rarely Used",
    project: "Lead routing",
  },
  {
    id: "example-vercel",
    toolName: "Vercel Pro",
    category: "Hosting & Infrastructure",
    cost: 240,
    billingCycle: "Annual",
    usageStatus: "Essential",
    project: "Product hosting",
  },
];

export function monthlyEquivalent(subscription: Subscription) {
  const cost = Number.isFinite(subscription.cost)
    ? Math.max(subscription.cost, 0)
    : 0;
  return subscription.billingCycle === "Annual" ? cost / 12 : cost;
}

export function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function detectOverlaps(subscriptions: Subscription[]): Overlap[] {
  return overlapRuleGroups
    .map((rule) => ({
      group: rule.group,
      tools: subscriptions.filter((subscription) => {
        const toolName = subscription.toolName.trim().toLowerCase();
        return toolName && rule.names.some((name) => toolName.includes(name));
      }),
    }))
    .filter((overlap) => overlap.tools.length >= 2);
}

export function buildCutList(
  subscriptions: Subscription[],
  overlaps: Overlap[],
): CutListItem[] {
  const overlapIds = new Set(
    overlaps.flatMap((overlap) => overlap.tools.map((tool) => tool.id)),
  );

  return subscriptions.map((subscription) => {
    const monthly = monthlyEquivalent(subscription);

    if (subscription.usageStatus === "Not Used") {
      return {
        subscription,
        monthlyEquivalent: monthly,
        recommendation: "Cancel",
        reason: "Marked as not used.",
        potentialSavings: monthly,
      };
    }

    if (
      subscription.usageStatus === "Rarely Used" &&
      subscription.billingCycle === "Annual"
    ) {
      return {
        subscription,
        monthlyEquivalent: monthly,
        recommendation: "Review before renewal",
        reason: "Rarely used annual plan; check the renewal date first.",
        potentialSavings: monthly * 0.5,
      };
    }

    if (subscription.usageStatus === "Rarely Used") {
      return {
        subscription,
        monthlyEquivalent: monthly,
        recommendation: "Review or pause",
        reason: "Usage may not justify the full monthly cost.",
        potentialSavings: monthly * 0.5,
      };
    }

    if (subscription.usageStatus === "Essential") {
      return {
        subscription,
        monthlyEquivalent: monthly,
        recommendation: "Keep",
        reason: "Marked as essential to current work.",
        potentialSavings: 0,
      };
    }

    if (overlapIds.has(subscription.id)) {
      return {
        subscription,
        monthlyEquivalent: monthly,
        recommendation: "Compare and consolidate",
        reason: "Another tool appears to cover a similar use case.",
        potentialSavings: monthly * 0.25,
      };
    }

    return {
      subscription,
      monthlyEquivalent: monthly,
      recommendation: "Keep or review",
      reason: "Active subscription with no urgent cut signal.",
      potentialSavings: 0,
    };
  });
}

export function costsByCategory(subscriptions: Subscription[]) {
  const totals = new Map<Category, number>();

  subscriptions.forEach((subscription) => {
    totals.set(
      subscription.category,
      (totals.get(subscription.category) ?? 0) + monthlyEquivalent(subscription),
    );
  });

  return Array.from(totals, ([category, monthly]) => ({ category, monthly })).sort(
    (a, b) => b.monthly - a.monthly,
  );
}

function csvCell(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function createCsv(subscriptions: Subscription[], cutList: CutListItem[]) {
  const recommendationById = new Map(
    cutList.map((item) => [item.subscription.id, item.recommendation]),
  );
  const headers = [
    "Tool",
    "Category",
    "Billing cycle",
    "Original cost",
    "Monthly equivalent",
    "Usage status",
    "Project",
    "Recommendation",
  ];
  const rows = subscriptions.map((subscription) => [
    subscription.toolName,
    subscription.category,
    subscription.billingCycle,
    subscription.cost.toFixed(2),
    monthlyEquivalent(subscription).toFixed(2),
    subscription.usageStatus,
    subscription.project,
    recommendationById.get(subscription.id) ?? "",
  ]);

  return [headers, ...rows]
    .map((row) => row.map((value) => csvCell(value)).join(","))
    .join("\r\n");
}
