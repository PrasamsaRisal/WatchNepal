"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import LoadingPanel from "@/components/LoadingPanel";
import SiteResult from "@/components/SiteResult";
import { getPublicSite } from "@/lib/api";

export default function SiteDetail({ id }) {
  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(
    async (mode) => {
      if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const data = await getPublicSite(id);
        if (!data) {
          setNotFound(true);
          setSite(null);
        } else {
          setNotFound(false);
          setSite(data);
        }
      } catch (err) {
        setError(err?.message || "Something went wrong while loading the site.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id]
  );

  useEffect(() => {
    load("initial");
  }, [load]);

  if (loading && !site) {
    return (
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-base font-semibold text-deep hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          ← Back to public status
        </Link>
        <LoadingPanel message="Loading website details…" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center sm:p-10">
        <h1 className="text-2xl font-bold">Website not found</h1>
        <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-deep">
          This website is not in the public status list.
        </p>
        <Link href="/" className="btn btn-primary mt-6">
          Back to public status
        </Link>
      </div>
    );
  }

  if (error && !site) {
    return (
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-base font-semibold text-deep hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          ← Back to public status
        </Link>
        <div className="card p-8 text-center sm:p-10" role="alert">
          <h1 className="text-2xl font-bold">
            We couldn&apos;t load this website
          </h1>
          <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-deep">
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
              Back to public status
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!site) return null;

  return (
    <div className="space-y-4">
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
      <SiteResult
        result={site}
        onRecheck={() => load("refresh")}
        rechecking={refreshing}
      />
    </div>
  );
}
