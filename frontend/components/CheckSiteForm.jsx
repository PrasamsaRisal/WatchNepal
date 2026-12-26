"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  MAX_WEBSITES_PER_CHECK,
  normalizeWebsiteUrl,
  parseWebsiteInput,
} from "@/lib/api";

export default function CheckSiteForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const tokens = parseWebsiteInput(value);
    if (tokens.length === 0) {
      setError("Enter at least one website address.");
      return;
    }

    const normalized = [];
    const invalid = [];

    for (const token of tokens) {
      const url = normalizeWebsiteUrl(token);
      if (!url) {
        invalid.push(token);
      } else if (!normalized.includes(url)) {
        normalized.push(url);
      }
    }

    if (invalid.length > 0) {
      const shown = invalid.slice(0, 3).join(", ");
      setError(
        `Please check these address${invalid.length === 1 ? "" : "es"}: ${shown}${
          invalid.length > 3 ? "…" : ""
        }`
      );
      return;
    }

    if (normalized.length > MAX_WEBSITES_PER_CHECK) {
      setError(`Please check up to ${MAX_WEBSITES_PER_CHECK} sites at a time.`);
      return;
    }

    setError("");
    router.push(`/check?urls=${encodeURIComponent(normalized.join("\n"))}`);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <label htmlFor="check-site-url" className="sr-only">
        Website addresses
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <textarea
          id="check-site-url"
          name="urls"
          rows={2}
          inputMode="url"
          autoComplete="url"
          placeholder="example.com, esewa.com.np, kantipur.com"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError("");
          }}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={
            error
              ? "check-site-help check-site-error"
              : "check-site-help"
          }
          className="field min-h-[5.75rem] flex-1 resize-y"
        />
        <button
          type="submit"
          className="btn btn-primary shrink-0 whitespace-nowrap px-5 py-3"
        >
          Check sites
        </button>
      </div>
      <p id="check-site-help" className="mt-2 text-sm text-deep/80">
        Enter one or more addresses, separated by a comma or a new line. Up to{" "}
        {MAX_WEBSITES_PER_CHECK} sites at a time.
      </p>
      {error && (
        <p
          id="check-site-error"
          role="alert"
          className="mt-2 text-sm font-semibold text-bad"
        >
          {error}
        </p>
      )}
    </form>
  );
}
