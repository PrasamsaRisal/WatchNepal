import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-mint/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-deep text-white shadow-sm"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path
                d="M12 3l7 3v5c0 4.5-2.8 8.2-7 10-4.2-1.8-7-5.5-7-10V6l7-3z"
                strokeLinejoin="round"
              />
              <path
                d="M9 12l2 2 4-5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>
            <span className="block text-xl font-bold leading-tight tracking-tight">
              WatchNepal
            </span>
            <span className="hidden text-sm text-deep/80 sm:block">
              Website monitoring for Nepal
            </span>
          </span>
        </Link>

        <Link href="/signin" className="btn btn-secondary">
          Sign in
        </Link>
      </div>
    </header>
  );
}
