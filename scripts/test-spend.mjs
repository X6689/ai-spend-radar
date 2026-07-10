import assert from "node:assert/strict";
import {
  buildCutList,
  createCsv,
  detectOverlaps,
  formatUsd,
  monthlyEquivalent,
} from "../src/lib/spend.ts";

function subscription(overrides = {}) {
  return {
    id: "test-tool",
    toolName: "Test Tool",
    category: "Other",
    cost: 20,
    billingCycle: "Monthly",
    usageStatus: "Active",
    project: "Test project",
    ...overrides,
  };
}

let passed = 0;

function test(name, run) {
  run();
  passed += 1;
  console.log(`PASS ${passed}: ${name}`);
}

test("$20 monthly becomes $20 monthly and $240 annual", () => {
  const monthly = monthlyEquivalent(subscription({ cost: 20 }));
  assert.equal(monthly, 20);
  assert.equal(monthly * 12, 240);
});

test("$120 annual becomes $10 monthly and $120 annual", () => {
  const monthly = monthlyEquivalent(
    subscription({ cost: 120, billingCycle: "Annual" }),
  );
  assert.equal(monthly, 10);
  assert.equal(monthly * 12, 120);
});

test("$99 annual becomes $8.25 monthly and $99 annual", () => {
  const monthly = monthlyEquivalent(
    subscription({ cost: 99, billingCycle: "Annual" }),
  );
  assert.equal(monthly, 8.25);
  assert.equal(monthly * 12, 99);
});

test("ChatGPT and Claude trigger AI Chat overlap", () => {
  const overlaps = detectOverlaps([
    subscription({ id: "chatgpt", toolName: "ChatGPT Plus", category: "AI Chat" }),
    subscription({ id: "claude", toolName: "Claude Pro", category: "AI Chat" }),
  ]);
  assert.equal(overlaps.length, 1);
  assert.equal(overlaps[0].group, "AI Chat");
});

test("Cursor and Windsurf trigger AI Coding overlap", () => {
  const overlaps = detectOverlaps([
    subscription({ id: "cursor", toolName: "Cursor Pro", category: "AI Coding" }),
    subscription({ id: "windsurf", toolName: "Windsurf", category: "AI Coding" }),
  ]);
  assert.equal(overlaps.length, 1);
  assert.equal(overlaps[0].group, "AI Coding");
});

test("Not Used $20 monthly includes at least $20 savings", () => {
  const tools = [subscription({ usageStatus: "Not Used", cost: 20 })];
  const cutList = buildCutList(tools, detectOverlaps(tools));
  assert.ok(cutList[0].potentialSavings >= 20);
  assert.equal(cutList[0].recommendation, "Cancel");
});

test("Essential tool does not add potential savings", () => {
  const tools = [subscription({ usageStatus: "Essential", cost: 500 })];
  const cutList = buildCutList(tools, detectOverlaps(tools));
  assert.equal(cutList[0].potentialSavings, 0);
  assert.equal(cutList[0].recommendation, "Keep");
});

test("Empty list produces finite zero totals", () => {
  const tools = [];
  const monthly = tools.reduce(
    (total, tool) => total + monthlyEquivalent(tool),
    0,
  );
  assert.equal(monthly, 0);
  assert.equal(monthly * 12, 0);
  assert.equal(detectOverlaps(tools).length, 0);
  assert.equal(buildCutList(tools, []).length, 0);
  assert.ok(Number.isFinite(monthly));
});

test("Negative and invalid amounts are corrected to zero", () => {
  assert.equal(monthlyEquivalent(subscription({ cost: -20 })), 0);
  assert.equal(monthlyEquivalent(subscription({ cost: Number.NaN })), 0);
});

test("Very large amount formats and exports without layout-breaking values", () => {
  const tools = [subscription({ toolName: "Large Cost Tool", cost: 1_000_000_000_000 })];
  const cutList = buildCutList(tools, []);
  const csv = createCsv(tools, cutList);
  assert.equal(formatUsd(monthlyEquivalent(tools[0])), "$1,000,000,000,000.00");
  assert.match(csv, /1000000000000\.00/);
  assert.match(csv, /Large Cost Tool/);
});

console.log(`\n${passed} spend tests passed.`);
