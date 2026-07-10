import Link from "next/link";
import { Calculator, Radar } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b border-white/10 bg-[#101310] text-white">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2 text-base font-bold">
          <span className="flex size-8 items-center justify-center rounded-md bg-[#d5ff64] text-[#181b18]">
            <Radar aria-hidden="true" size={18} strokeWidth={2.5} />
          </span>
          AI Spend Radar
        </Link>
        <nav className="flex items-center gap-2" aria-label="Primary navigation">
          <Link
            href="/audit"
            className="hidden px-3 py-2 text-sm font-bold text-[#c7cec5] transition hover:text-white sm:block"
          >
            Free audit
          </Link>
          <Link
            href="/calculator"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-bold text-[#181b18] transition hover:bg-[#e8ebe5]"
          >
            <Calculator aria-hidden="true" size={16} />
            <span className="hidden sm:inline">Open calculator</span>
            <span className="sm:hidden">Calculate</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
