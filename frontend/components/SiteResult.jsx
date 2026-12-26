import Link from "next/link";

import StatusBadge from "@/components/StatusBadge";
import {
  formatDateTime,
  formatResponse,
  prettyUrl,
  timeAgo,
} from "@/lib/format";
import { STATUS_EXPLANATIONS, describeHttpStatus } from "@/lib/status-info";

export function ResultSummaryCard({
  result,
  onRecheck,
  rechecking = false,
  compact = false,
  titleAs = "h1",
}) {
  const Heading = titleAs;
  const codeInfo = describeHttpStatus(result.status_code);
  const statusInfo = STATUS_EXPLANATIONS[result.status] || {
    headline: "Check result",
    description: "The result status is not recognised.",
  };

  return (
    <section
      className={`card p-5 sm:p-6 ${compact ? "h-full" : ""}`}
      aria-label={`Check result for ${result.name}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {result.category && (
              <span className="rounded-full border border-mint/80 bg-mist px-3 py-1 text-sm font-semibold text-deep">
                {result.category}
              </span>
            )}
            <span className="rounded-full border border-ok/25 bg-ok/10 px-3 py-1 text-sm font-bold text-ok">
              Live check
            </span>
          </div>

          <Heading className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-3xl">
            {result.name}
          </Heading>
          <p className="mt-1 break-all text-base text-deep">
            {prettyUrl(result.url)}
          </p>
        </div>

        <div className="shrink-0">
          <StatusBadge status={result.status} size="lg" />
        </div>
      </div>

      <p className="mt-4 text-lg font-bold text-ink sm:text-xl">
        {statusInfo.headline}
      </p>
      <p className="mt-1 text-base leading-relaxed text-deep">
        {statusInfo.description}
      </p>

      {result.error && (
        <div className="mt-4 rounded-xl border border-warn/30 bg-warn/5 px-4 py-3 text-base text-deep">
          <span className="font-semibold text-warn">Check note:</span>{" "}
          {result.error}
        </div>
      )}

      <dl
        className={`mt-5 grid gap-4 sm:grid-cols-2 ${
          compact ? "" : "xl:grid-cols-4"
        }`}
      >
        <div className="rounded-2xl border border-mint/80 bg-mist/60 p-4">
          <dt className="text-xs font-bold uppercase tracking-wide text-deep/80">
            HTTP status code
          </dt>
          <dd className="mt-1 text-2xl font-bold text-ink">
            {result.status_code ?? "—"}
          </dd>
          <p className="mt-1.5 text-sm leading-relaxed text-deep">
            <span className="font-semibold text-ink">{codeInfo.name}.</span>{" "}
            {codeInfo.text}
          </p>
        </div>

        <div className="rounded-2xl border border-mint/80 bg-mist/60 p-4">
          <dt className="text-xs font-bold uppercase tracking-wide text-deep/80">
            Response time
          </dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 text-2xl font-bold text-ink">
            {formatResponse(result.response_time_ms)}
            {/* "Slow" comes straight from data — never calculated here. */}
            {result.slow === true && (
              <span className="rounded-full border border-warn/25 bg-warn/10 px-2.5 py-0.5 text-sm font-bold leading-tight text-warn">
                Slow
              </span>
            )}
          </dd>
          <p className="mt-1.5 text-sm leading-relaxed text-deep">
            Time the check waited for the website to answer.
          </p>
        </div>

        <div className="rounded-2xl border border-mint/80 bg-mist/60 p-4">
          <dt className="text-xs font-bold uppercase tracking-wide text-deep/80">
            Last checked
          </dt>
          <dd className="mt-1 text-2xl font-bold text-ink">
            {timeAgo(result.last_checked)}
          </dd>
          <p className="mt-1.5 text-sm leading-relaxed text-deep">
            {formatDateTime(result.last_checked)}
          </p>
        </div>

        <div className="rounded-2xl border border-mint/80 bg-mist/60 p-4">
          <dt className="text-xs font-bold uppercase tracking-wide text-deep/80">
            Result source
          </dt>
          <dd className="mt-1 text-2xl font-bold text-ink">Backend</dd>
          <p className="mt-1.5 text-sm leading-relaxed text-deep">
            Returned by the FastAPI monitoring service — not calculated in the
            browser.
          </p>
        </div>
      </dl>

      {onRecheck && (
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRecheck}
            disabled={rechecking}
            className="btn btn-primary px-5 py-3"
          >
            {rechecking ? "Checking…" : "Check again"}
          </button>
          <Link href="/" className="btn btn-secondary px-5 py-3">
            Check another site
          </Link>
        </div>
      )}
    </section>
  );
}

export function ResultExplainer({ results }) {
  return (
    <section className="card p-5 sm:p-6" aria-labelledby="result-explained">
      <h2 id="result-explained" className="text-xl font-bold">
        {results.length > 1 ? "What these results mean" : "What this result means"}
      </h2>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {["up", "degraded", "down"].map((key) => {
          const active = results.some((result) => result.status === key);
          return (
            <div
              key={key}
              className={`rounded-2xl border p-4 ${
                active
                  ? "border-accent/60 bg-mint/35"
                  : "border-mint/70 bg-mist/40"
              }`}
            >
              <StatusBadge status={key} />
              <p className="mt-3 text-sm leading-relaxed text-deep">
                {STATUS_EXPLANATIONS[key].summary}
              </p>
            </div>
          );
        })}
      </div>

      <h3 className="mt-6 text-base font-bold">HTTP status codes in short</h3>
      <ul className="mt-2 space-y-2 text-sm leading-relaxed text-deep">
        <li>
          <span className="font-semibold text-ink">2xx (200, 204):</span>{" "}
          success — the server answered normally.
        </li>
        <li>
          <span className="font-semibold text-ink">3xx (301, 302):</span>{" "}
          redirect — the check follows redirects automatically.
        </li>
        <li>
          <span className="font-semibold text-ink">4xx (403, 404, 429):</span>{" "}
          client-side problem such as blocked, missing or rate-limited — shown
          as Degraded.
        </li>
        <li>
          <span className="font-semibold text-ink">5xx (500, 503):</span>{" "}
          server-side failure — shown as Down.
        </li>
        <li>
          <span className="font-semibold text-ink">No code:</span> timeout, DNS
          or connection failure — also shown as Down.
        </li>
      </ul>

      <h3 className="mt-6 text-base font-bold">
        Why response times differ with the same status code
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-deep">
        Two sites can both return 200 OK and still take different times. Response
        time depends on server load and processing speed, network distance and
        routing, DNS lookup and TLS handshake, the number of redirects followed,
        cache or CDN behaviour, and rate limits. With a live backend, the total
        time is measured from sending the request to receiving the response,
        including any retries and waits.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-deep">
        Status, status code, response time and any Slow flag come from the
        backend result. The frontend only formats them for display.
      </p>
    </section>
  );
}

export default function SiteResult({
  result,
  onRecheck,
  rechecking = false,
}) {
  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-base font-semibold text-deep hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          ← Back to public status
        </Link>
      </div>

      <ResultSummaryCard
        result={result}
        onRecheck={onRecheck}
        rechecking={rechecking}
        titleAs="h1"
      />

      <ResultExplainer results={[result]} />
    </div>
  );
}
