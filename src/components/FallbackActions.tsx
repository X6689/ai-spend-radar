"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useState } from "react";
import { buildMailto, copyText } from "@/lib/feedback";

type FallbackActionsProps = {
  content: string;
};

export function FallbackActions({ content }: FallbackActionsProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">(
    "idle",
  );

  async function handleCopy() {
    const copied = await copyText(content);
    setCopyState(copied ? "copied" : "manual");
  }

  return (
    <div className="mt-5 grid gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={buildMailto("AI Spend Radar free audit request", content)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#181b18] px-4 text-sm font-bold text-white transition hover:bg-[#303630]"
        >
          <Mail aria-hidden="true" size={17} />
          Open email draft
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#bfc7bd] bg-white px-4 text-sm font-bold transition hover:border-[#7e897c]"
        >
          {copyState === "copied" ? (
            <Check aria-hidden="true" size={17} />
          ) : (
            <Copy aria-hidden="true" size={17} />
          )}
          {copyState === "copied" ? "Copied" : "Copy Audit Request"}
        </button>
      </div>
      {copyState === "manual" ? (
        <label className="grid gap-2 text-xs font-bold text-[#8a4a10]">
          Clipboard access is restricted. Select and copy the request:
          <textarea
            readOnly
            value={content}
            onFocus={(event) => event.currentTarget.select()}
            rows={10}
            className="resize-y rounded-md border border-[#e5b36b] bg-white p-3 font-mono text-xs font-normal leading-5 text-[#181b18]"
          />
        </label>
      ) : null}
    </div>
  );
}
