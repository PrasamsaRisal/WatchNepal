"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import LoadingPanel from "@/components/LoadingPanel";
import SiteResult, {
  ResultExplainer,
  ResultSummaryCard,
} from "@/components/SiteResult";
import { checkWebsites, parseWebsiteInput } from "@/lib/api";
import { prettyUrl } from "@/lib/format";

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 rounded-lg text-base font-semibold text-deep hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      ← Back to public status
    </Link>
  );
}

export default function CheckSiteResult({ input }) {
  const tokens = useMemo(() => parseWebsiteInput(input), [input]);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(
    async (mode) => {
      if (tokens.length === 0) {
        setItems([]);
        setError("No website address was given.");
        setLoading(false);
        return;
      }

      if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const outcomes = await checkWebsites(tokens);
        setItems(outcomes);
        setUpdatedAt(new Date());
      } catch (err) {
        setError(err?.message || "The check failed. Please try again.");
        if (mode !== "refresh") setItems([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [tokens]
  );

  useEffect(() => {
    load("initial");
  }, [load]);

  if (loading && items.length === 0) {
    return (
      <div className="space-y-4">
        <BackLink />
        <LoadingPanel
          message={
            tokens.length > 1
              ? `Checking ${tokens.length} websites…`
              : tokens.length === 1
                ? `Checking ${prettyUrl(tokens[0])}…`
                : "Preparing the check…"
          }
        />
      </div>
    );
  }

  if (error && items.length === 0) {
    return (
      <div className="space-y-4">
        <BackLink />
        <div className="card p-8 text-center sm:p-10" role="alert">
          <h1 className="text-2xl font-bold">
            We couldn&apos;t check this website
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-deep">
            {error}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => load("initial")}
              className="btn btn-primary"
            >
              Try again
            </button>
            <Link href="/" className="btn btn-secondary">
              Check another site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) return null;

  // One website: keep the full single-result view.
  if (items.length === 1) {
    const item = items[0];

    if (!item.ok) {
      return (
        <div className="space-y-4">
          <BackLink />
          <div className="card p-8 text-center sm:p-10" role="alert">
            <h1 className="text-2xl font-bold">
              We couldn&apos;t check this website
            </h1>
            <p className="mx-auto mt-2 break-all text-base font-semibold text-deep">
              {item.input}
            </p>
            <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-deep">
              {item.error}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => load("initial")}
                className="btn btn-primary"
              >
                Try again
              </button>
              <Link href="/" className="btn btn-secondary">
                Check another site
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return <SiteResult result={item.result} onRecheck={() => load("refresh")} rechecking={refreshing} />;
  }

  // Two or more websites: show all results together on one page.
  const okResults = items
    .filter((item) => item.ok)
    .map((item) => item.result);

  return (
    <div className="space-y-5">
      <BackLink />

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-bad/25 bg-bad/5 px-4 py-3 text-base text-bad sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            <span className="font-semibold">Couldn&apos;t refresh.</span> {error}
          </p>
          <button
            type="button"
            onClick={() => load("refresh")}
            className="btn btn-secondary px-3 py-1.5 text-sm"
          >
            Try again
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Check results
          </h1>
          <p className="mt-1 text-base text-deep">
            {items.length} {items.length === 1 ? "website" : "websites"} checked
            {" "}by the backend
            {updatedAt && (
              <>
                {" "}
                · updated at{" "}
                {updatedAt.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => load("refresh")}
          disabled={refreshing}
          className="btn btn-primary shrink-0 px-5 py-3"
        >
          {refreshing ? "Checking…" : "Check all again"}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {items.map((item, index) =>
          item.ok ? (
            <ResultSummaryCard
              key={`${item.result.id}-${index}`}
              result={item.result}
              compact
              titleAs="h2"
            />
          ) : (
            <section
              key={`error-${index}`}
              className="card flex h-full flex-col justify-center p-5 sm:p-6"
              role="alert"
            >
              <h2 className="break-words text-xl font-bold">
                Couldn&apos;t check this website
              </h2>
              <p className="mt-2 break-all text-base font-semibold text-deep">
                {item.input}
              </p>
              <p className="mt-2 text-base leading-relaxed text-deep">
                {item.error}
              </p>
            </section>
          )
        )}
      </div>

      {okResults.length > 0 && <ResultExplainer results={okResults} />}
    </div>
  );
}
