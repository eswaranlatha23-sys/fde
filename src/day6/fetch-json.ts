// Shared helper for Scenarios 1 and 3: GET a URL, give up after a timeout, return the parsed JSON.
//
// It returns `unknown` on purpose: TypeScript interfaces disappear at runtime, so the caller
// must check the data with a type guard before treating it as an Invoice, a User or a Post.

import nodeFetch from "node-fetch";

// Node 18+ has fetch built in; Node 16 does not, so fall back to the node-fetch package.
const fetchFn = (globalThis.fetch ?? nodeFetch) as unknown as typeof fetch;

/** The server answered, but with an error status such as 404. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

/** The request took longer than the timeout and was cancelled. */
export class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TimeoutError";
  }
}

/** No answer at all: server not running, no internet, wrong address. */
export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NetworkError";
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function fetchJson(url: string, timeoutMs = 5000): Promise<unknown> {
  // AbortController cancels the request when the timer fires.
  // (AbortSignal.timeout() would do this in one line, but Node 16 doesn't have it.)
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchFn(url, { signal: controller.signal });
    const text = await response.text(); // reading the body is covered by the timeout too
    let data: unknown = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        throw new HttpError(response.status, `${url} did not return JSON`);
      }
    }
    if (!response.ok) {
      // FastAPI puts its message in "detail".
      const detail = isRecord(data) && typeof data.detail === "string" ? data.detail : response.statusText;
      throw new HttpError(response.status, detail);
    }
    return data;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (controller.signal.aborted) {
      throw new TimeoutError(`Gave up on ${url} after ${timeoutMs / 1000} seconds`);
    }
    throw new NetworkError(`Could not reach ${url} (${error instanceof Error ? error.message : String(error)})`);
  } finally {
    clearTimeout(timer);
  }
}
