// Single data layer for the whole frontend.
// Pages and components call these functions instead of reading data directly.
//
// All check results come from the FastAPI backend:
//   POST /backend-api/domains/check  (Next.js proxy)
//     -> FastAPI POST /domains/check
//     -> backend/services/monitoring.py:check_website()
//
// The browser never calculates statuses, response times or slow labels.

import { publicSites } from "./public-sites";

export const MAX_WEBSITES_PER_CHECK = 10;

const STATUS_MAP = {
  UP: "up",
  DEGRADED: "degraded",
  DOWN: "down",
};

function getHostname(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * Split the "Check sites" text box into individual addresses.
 * Accepts commas, new lines, semicolons and spaces.
 */
export function parseWebsiteInput(input) {
  return String(input || "")
    .split(/[\s,;]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

/**
 * Turn user input like "example.com" into a valid URL.
 * Returns null when the address is not usable.
 */
export function normalizeWebsiteUrl(input) {
  const trimmed = String(input || "").trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    const host = parsed.hostname;
    const looksLikeHost =
      host === "localhost" ||
      host.includes(".") ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

    if (!host || !looksLikeHost) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Call the backend monitoring endpoint for one URL.
 * Classification (UP / DEGRADED / DOWN) and response time are produced by
 * backend/services/monitoring.py:check_website().
 */
async function backendCheck(url) {
  let response;

  try {
    response = await fetch("/backend-api/domains/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  } catch {
    throw new Error(
      "Could not reach the monitoring backend. Make sure the backend is running."
    );
  }

  if (!response.ok) {
    let detail = "";
    try {
      const body = await response.json();
      if (typeof body?.detail === "string") {
        detail = body.detail;
      } else if (Array.isArray(body?.detail)) {
        detail = body.detail
          .map((item) => item?.msg)
          .filter(Boolean)
          .join(", ");
      }
    } catch {
      // Not JSON (for example a proxy error page).
    }

    throw new Error(
      detail
        ? `The monitoring backend rejected the check: ${detail}`
        : `Could not reach the monitoring backend (HTTP ${response.status}). Make sure the backend is running.`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The monitoring backend returned an invalid response.");
  }

  if (!data || !STATUS_MAP[data.status]) {
    throw new Error("The monitoring backend returned an unexpected result.");
  }

  return data;
}

function mapBackendResult(base, data) {
  return {
    ...base,
    // Only map the backend's label to the UI style key. The classification
    // itself comes from check_website() in monitoring.py.
    status: STATUS_MAP[data.status],
    status_code: data.status_code ?? null,
    response_time_ms: data.response_time_ms ?? null,
    // "Slow" is shown only when the backend sends it. It is never calculated here.
    slow: data.slow === true,
    attempts: data.attempts ?? null,
    error: data.error ?? null,
    // The backend response has no timestamp yet, so use checked_at if provided,
    // otherwise the time the result arrived in the browser.
    last_checked: data.checked_at ?? new Date().toISOString(),
  };
}

function baseForSite(site) {
  return {
    id: site.id,
    name: site.name,
    url: site.url,
    category: site.category,
  };
}

/**
 * Public status for major Nepali websites (no sign-in needed).
 * Each listed URL is checked by the backend in parallel.
 */
export async function getPublicStatus() {
  return Promise.all(
    publicSites.map(async (site) => {
      const data = await backendCheck(site.url);
      return mapBackendResult(baseForSite(site), data);
    })
  );
}

/**
 * One public site by id, for the detail "deck".
 * Returns null when the id is unknown.
 */
export async function getPublicSite(id) {
  const site = publicSites.find((item) => item.id === id);
  if (!site) return null;

  const data = await backendCheck(site.url);
  return mapBackendResult(baseForSite(site), data);
}

/**
 * Check any website address typed by the user, through the backend.
 */
export async function checkWebsite(rawUrl) {
  const url = normalizeWebsiteUrl(rawUrl);
  if (!url) {
    throw new Error("Enter a valid website address, for example example.com.");
  }

  const host = getHostname(url);
  const sample = publicSites.find((site) => getHostname(site.url) === host);

  const base = {
    id: sample ? sample.id : `check-${host}`,
    name: sample ? sample.name : host,
    url,
    category: sample ? sample.category : "Checked site",
  };

  const data = await backendCheck(url);
  return mapBackendResult(base, data);
}

/**
 * Check several websites at the same time (in parallel backend requests).
 * Returns one outcome per address: { input, ok: true, result } or
 * { input, ok: false, error }. One bad address does not stop the others.
 */
export async function checkWebsites(rawInput) {
  const tokens = Array.isArray(rawInput)
    ? rawInput
    : parseWebsiteInput(rawInput);

  const seen = new Set();
  const uniqueTokens = [];

  for (const token of tokens) {
    const normalized = normalizeWebsiteUrl(token);
    const key = normalized || `invalid:${token.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueTokens.push(token);
  }

  return Promise.all(
    uniqueTokens.map(async (token) => {
      try {
        const result = await checkWebsite(token);
        return { input: token, ok: true, result };
      } catch (err) {
        return {
          input: token,
          ok: false,
          error: err?.message || "The check failed. Please try again.",
        };
      }
    })
  );
}
