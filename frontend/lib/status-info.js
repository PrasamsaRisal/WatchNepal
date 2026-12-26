// Plain-language explanations shown on the site detail page.
// These do not calculate or change any check result.

const HTTP_CODES = {
  200: { name: "OK", text: "The server answered normally." },
  201: { name: "Created", text: "The request succeeded and a resource was created." },
  204: { name: "No Content", text: "The server answered successfully with an empty body." },
  301: { name: "Moved Permanently", text: "The page has moved permanently. Checks follow redirects automatically." },
  302: { name: "Found", text: "A temporary redirect. Checks follow it automatically." },
  304: { name: "Not Modified", text: "The cached copy is still valid." },
  400: { name: "Bad Request", text: "The server rejected the request." },
  401: { name: "Unauthorized", text: "The page requires login." },
  403: { name: "Forbidden", text: "Access to the page is blocked." },
  404: { name: "Not Found", text: "The page does not exist at this address." },
  429: { name: "Too Many Requests", text: "The site is rate-limiting requests." },
  500: { name: "Internal Server Error", text: "The server ran into an unexpected problem." },
  502: { name: "Bad Gateway", text: "A proxy or gateway got an invalid answer from the server." },
  503: { name: "Service Unavailable", text: "The server is overloaded or temporarily unavailable." },
  504: { name: "Gateway Timeout", text: "A proxy or gateway timed out waiting for the server." },
};

export function describeHttpStatus(code) {
  if (code === null || code === undefined) {
    return {
      name: "No response",
      text: "No HTTP status code was received (timeout, DNS or connection failure).",
    };
  }

  if (HTTP_CODES[code]) return HTTP_CODES[code];

  const family = Math.floor(code / 100);
  if (family === 2) {
    return { name: "Success", text: "The server answered successfully." };
  }
  if (family === 3) {
    return {
      name: "Redirect",
      text: "The site redirects somewhere else. Checks follow redirects automatically.",
    };
  }
  if (family === 4) {
    return {
      name: "Client error",
      text: "The server rejected the request (client-side error).",
    };
  }
  if (family === 5) {
    return { name: "Server error", text: "The server failed to handle the request." };
  }
  return { name: "Unknown status", text: "This is an unusual HTTP status code." };
}

export const STATUS_EXPLANATIONS = {
  up: {
    headline: "This website is up",
    description: "The server answered with a healthy status code (2xx or 3xx).",
    summary: "Healthy response: the site answered with a 2xx or 3xx status code.",
  },
  degraded: {
    headline: "This website is responding with a warning",
    description:
      "The server answered, but with a 4xx status such as 403, 404 or 429 (blocked or rate-limited).",
    summary:
      "Partial problem: the site answered, but with a 4xx status (for example, blocked or rate-limited).",
  },
  down: {
    headline: "This website is down",
    description:
      "The check got a server error (5xx), timed out, or could not connect.",
    summary:
      "Not working: the site returned a 5xx error, timed out, or could not be reached.",
  },
};
