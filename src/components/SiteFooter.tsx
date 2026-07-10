import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-[#101310] py-8 text-[#9fa89d]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-5 text-sm sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-bold text-white">AI Spend Radar</p>
          <p className="mt-1">Product status: Early MVP · Estimates only.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer navigation">
          <Link href="/privacy" className="transition hover:text-white">
            Privacy
          </Link>
          <Link href="/audit" className="transition hover:text-white">
            Feedback
          </Link>
          <Link href="/audit" className="transition hover:text-white">
            Free audit research
          </Link>
        </nav>
      </div>
    </footer>
  );
}
