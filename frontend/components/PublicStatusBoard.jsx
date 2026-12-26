"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import CheckSiteForm from "@/components/CheckSiteForm";
import StatusBadge from "@/components/StatusBadge";
import { getPublicStatus } from "@/lib/api";
import { formatResponse, prettyUrl, timeAgo } from "@/lib/format";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "up", label: "Up" },
  { key: "issues", label: "Issues" },
];

const INITIAL_VISIBLE = 5;

const STATUS_RANK = { down: 0, degraded: 1, up: 2 };

function RefreshIcon({ spinning }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite" className="space-y-5">
      <span className="sr-only">Loading public status…</span>

      <div className="card animate-pulse p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 shrink-0 rounded-full bg-mint/70" />
            <div className="space-y-2">
              <div className="h-5 w-52 max-w-full rounded bg-mint/70" />
              <div className="h-4 w-64 max-w-full rounded bg-mint/60" />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-16 w-24 rounded-xl bg-mint/60" />
            ))}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-mint/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-2">
            <div className="h-5 w-56 max-w-full rounded bg-mint/70" />
            <div className="h-4 w-72 max-w-full rounded bg-mint/60" />
          </div>
          <div className="h-10 w-28 rounded-lg bg-mint/60" />
        </div>
        <ul className="divide-y divide-mint/60">
          {Array.from({ length: 5 }).map((_, index) => (
            <li
              key={index}
              className="flex animate-pulse items-center justify-between gap-4 px-5 py-5 sm:px-6"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-5 w-44 max-w-full rounded bg-mint/70" />
                <div className="h-4 w-56 max-w-full rounded bg-mint/60" />
              </div>
              <div className="h-7 w-20 shrink-0 rounded-full bg-mint/70" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function PublicStatusBoard() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);

  const load = useCallback(async (mode) => {
    if (mode === "refresh") {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const data = await getPublicStatus();
      setSites(data);
      setLastUpdatedAt(new Date());
    } catch (err) {
      setError(err?.message || "Something went wrong while loading statuses.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load("initial");
  }, [load]);

  const counts = useMemo(() => {
    return {
      all: sites.length,
      up: sites.filter((site) => site.status === "up").length,
      degraded: sites.filter((site) => site.status === "degraded").length,
      down: sites.filter((site) => site.status === "down").length,
    };
  }, [sites]);

  const filteredSites = useMemo(() => {
    // Show problems first so the first deck is useful at a glance.
    const ordered = [...sites].sort(
      (a, b) =>
        (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9)
    );
    if (filter === "up") return ordered.filter((site) => site.status === "up");
    if (filter === "issues") {
      return ordered.filter(
        (site) => site.status === "degraded" || site.status === "down"
      );
    }
    return ordered;
  }, [filter, sites]);

  const visibleSites = showAll
    ? filteredSites
    : filteredSites.slice(0, INITIAL_VISIBLE);

  const overall = useMemo(() => {
    if (counts.down > 0) {
      return {
        tone: "bad",
        title: `${counts.down} site${counts.down === 1 ? "" : "s"} down`,
        description:
          counts.degraded > 0
            ? `${counts.up} up, ${counts.degraded} degraded, ${counts.down} down right now.`
            : `${counts.up} of ${counts.all} sites are responding normally.`,
      };
    }
    if (counts.degraded > 0) {
      return {
        tone: "warn",
        title: "Some sites are degraded",
        description: `${counts.up} up and ${counts.degraded} degraded in the latest check.`,
      };
    }
    return {
      tone: "ok",
      title: "All monitored sites are up",
      description: `All ${counts.all} sites responded normally in the latest check.`,
    };
  }, [counts]);

  const filterCounts = {
    all: counts.all,
    up: counts.up,
    issues: counts.degraded + counts.down,
  };

  const toneStyles = {
    ok: {
      box: "border-ok/25 bg-ok/10 text-ok",
      icon: (
        <path
          d="M5 13l4 4L19 7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ),
    },
    warn: {
      box: "border-warn/25 bg-warn/10 text-warn",
      icon: (
        <path
          d="M12 8v5m0 3.5h.01M10.3 4.6L2.9 17.5A1.8 1.8 0 004.4 20h15.2a1.8 1.8 0 001.5-2.5L13.7 4.6a1.95 1.95 0 00-3.4 0z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ),
    },
    bad: {
      box: "border-bad/25 bg-bad/10 text-bad",
      icon: (
        <path
          d="M7 7l10 10M17 7L7 17"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ),
    },
  }[overall.tone];

  let statusContent;

  if (loading && sites.length === 0) {
    statusContent = <LoadingSkeleton />;
  } else if (error && sites.length === 0) {
    statusContent = (
      <div className="card p-8 text-center sm:p-10" role="alert">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-bad/20 bg-bad/10 text-bad">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-7 w-7"
            aria-hidden="true"
          >
            <path
              d="M12 8v5m0 3.5h.01M10.3 4.6L2.9 17.5A1.8 1.8 0 004.4 20h15.2a1.8 1.8 0 001.5-2.5L13.7 4.6a1.95 1.95 0 00-3.4 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h2 className="mt-4 text-xl font-bold sm:text-2xl">
          We couldn&apos;t load the public status
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-base leading-relaxed text-deep">
          {error} Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={() => load("initial")}
          className="btn btn-primary mt-6"
        >
          Try again
        </button>
      </div>
    );
  } else if (sites.length === 0) {
    statusContent = (
      <div className="card p-8 text-center sm:p-10">
        <h2 className="text-xl font-bold sm:text-2xl">No sites to show yet</h2>
        <p className="mx-auto mt-2 max-w-lg text-base leading-relaxed text-deep">
          Public websites are not being monitored right now. Please check back
          soon.
        </p>
      </div>
    );
  } else {
    statusContent = (
      <>
        {/* Overall summary */}
        <section className="card p-5 sm:p-6" aria-label="Overall status">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border ${toneStyles.box}`}
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="h-6 w-6"
                >
                  {toneStyles.icon}
                </svg>
              </span>
              <div>
                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                  {overall.title}
                </h2>
                <p className="mt-1 text-base leading-relaxed text-deep">
                  {overall.description}
                </p>
              </div>
            </div>

            <dl className="flex flex-wrap items-center gap-2 sm:grid sm:grid-cols-3 sm:gap-3 sm:text-center">
              <div className="flex items-center gap-2 rounded-xl border border-mint/70 bg-mist/70 px-3 py-2 sm:flex-col sm:items-center sm:justify-center sm:gap-0.5 sm:px-4">
                <dt className="text-sm font-semibold uppercase tracking-wide text-deep/80">
                  Up
                </dt>
                <dd className="text-xl font-bold text-ok sm:text-2xl">
                  {counts.up}
                </dd>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-mint/70 bg-mist/70 px-3 py-2 sm:flex-col sm:items-center sm:justify-center sm:gap-0.5 sm:px-4">
                <dt className="text-sm font-semibold uppercase tracking-wide text-deep/80">
                  Degraded
                </dt>
                <dd className="text-xl font-bold text-warn sm:text-2xl">
                  {counts.degraded}
                </dd>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-mint/70 bg-mist/70 px-3 py-2 sm:flex-col sm:items-center sm:justify-center sm:gap-0.5 sm:px-4">
                <dt className="text-sm font-semibold uppercase tracking-wide text-deep/80">
                  Down
                </dt>
                <dd className="text-xl font-bold text-bad sm:text-2xl">
                  {counts.down}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-bad/25 bg-bad/5 px-4 py-3 text-base text-bad sm:flex-row sm:items-center sm:justify-between"
          >
            <p>
              <span className="font-semibold">Couldn&apos;t refresh.</span>{" "}
              {error}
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

        {/* Site list — first 5 only, full list behind "Show all" */}
        <section className="card overflow-hidden" aria-label="Website statuses">
          <div className="flex flex-col gap-4 border-b border-mint/70 px-4 py-4 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-xl font-bold">Major Nepali websites</h2>
              <p className="mt-1 text-sm text-deep">
                Showing {visibleSites.length} of {sites.length}{" "}
                {sites.length === 1 ? "site" : "sites"} · Live checks from the
                backend
                {lastUpdatedAt && (
                  <>
                    {" "}
                    · updated at{" "}
                    {lastUpdatedAt.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex rounded-full border border-mint bg-mist/60 p-1"
                role="group"
                aria-label="Filter by status"
              >
                {FILTERS.map((item) => {
                  const active = filter === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setFilter(item.key);
                        setShowAll(false);
                      }}
                      aria-pressed={active}
                      className={`rounded-full px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        active
                          ? "bg-deep text-white shadow-sm"
                          : "text-deep hover:bg-white"
                      }`}
                    >
                      {item.label} ({filterCounts[item.key]})
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => load("refresh")}
                disabled={refreshing}
                className="btn btn-secondary px-3.5 py-2 text-sm"
                aria-label="Refresh statuses"
              >
                <RefreshIcon spinning={refreshing} />
                {refreshing ? "Refreshing…" : "Refresh"}
              </button>
            </div>
          </div>

          {/* Desktop column headers */}
          <div className="hidden border-b border-mint/60 bg-mist/50 px-6 py-3 text-xs font-bold uppercase tracking-wider text-deep/80 xl:grid xl:grid-cols-[minmax(0,1fr)_124px_72px_168px_132px_144px] xl:items-center xl:gap-4">
            <span>Website</span>
            <span>Status</span>
            <span>HTTP</span>
            <span>Response time</span>
            <span>Last checked</span>
            <span aria-hidden="true" />
          </div>

          {filteredSites.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-base font-semibold text-ink">
                No sites match this filter
              </p>
              <p className="mt-1 text-sm text-deep">
                Choose “All” to see every site again.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-mint/60">
              {visibleSites.map((site) => (
                <li
                  key={site.id}
                  className="px-4 py-5 transition-colors hover:bg-mist/50 sm:px-6 xl:grid xl:grid-cols-[minmax(0,1fr)_124px_72px_168px_132px_144px] xl:items-center xl:gap-4"
                >
                  <div className="flex items-start justify-between gap-3 xl:block">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-ink sm:text-lg">
                          {site.name}
                        </h3>
                        <span className="rounded-full border border-mint/80 bg-mist px-2.5 py-0.5 text-xs font-semibold text-deep">
                          {site.category}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm text-deep/80">
                        {prettyUrl(site.url)}
                      </p>
                    </div>
                    <div className="shrink-0 xl:hidden">
                      <StatusBadge status={site.status} />
                    </div>
                  </div>

                  <div className="hidden xl:block">
                    <StatusBadge status={site.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 xl:contents">
                    <div>
                      <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wide text-deep/70 xl:hidden">
                        HTTP
                      </span>
                      <span className="font-mono text-base font-bold text-ink">
                        {site.status_code ?? "—"}
                      </span>
                    </div>

                    <div>
                      <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wide text-deep/70 xl:hidden">
                        Response
                      </span>
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="whitespace-nowrap text-base font-bold text-ink">
                          {formatResponse(site.response_time_ms)}
                        </span>
                        {/* "Slow" comes straight from data — never calculated here. */}
                        {site.slow === true && (
                          <span className="rounded-full border border-warn/25 bg-warn/10 px-2 py-0.5 text-xs font-bold leading-none text-warn">
                            Slow
                          </span>
                        )}
                      </span>
                    </div>

                    <div>
                      <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wide text-deep/70 xl:hidden">
                        Last checked
                      </span>
                      <span
                        className="whitespace-nowrap text-sm text-deep"
                        title={new Date(site.last_checked).toLocaleString()}
                      >
                        {timeAgo(site.last_checked)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 xl:mt-0">
                    <Link
                      href={`/status/${site.id}`}
                      className="btn btn-secondary w-full px-3 py-2 text-sm xl:w-auto"
                    >
                      Check site →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {filteredSites.length > INITIAL_VISIBLE && (
            <div className="border-t border-mint/60 px-4 py-4 text-center sm:px-6">
              <button
                type="button"
                onClick={() => setShowAll((value) => !value)}
                className="btn btn-secondary px-5 py-2.5 text-sm"
              >
                {showAll
                  ? "Show fewer sites"
                  : `Show all ${filteredSites.length} sites`}
              </button>
            </div>
          )}
        </section>

        <p className="px-1 text-sm leading-relaxed text-deep/80">
          Each result comes from the backend check for that website. HTTP
          codes: 2xx/3xx is healthy, 4xx is degraded and 5xx or no response is
          down.
        </p>
      </>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Check a site */}
      <section className="card p-5 sm:p-6" aria-labelledby="check-site-heading">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="max-w-xl">
            <h2
              id="check-site-heading"
              className="text-xl font-bold sm:text-2xl"
            >
              Check sites
            </h2>
            <p className="mt-1 text-base leading-relaxed text-deep">
              Type one or more website addresses to see their results together
              on one page.
            </p>
          </div>
          <div className="w-full lg:max-w-xl">
            <CheckSiteForm />
          </div>
        </div>
      </section>

      {statusContent}
    </div>
  );
}
