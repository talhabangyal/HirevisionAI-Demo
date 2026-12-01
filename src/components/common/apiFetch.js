'use client';

const TRANSIENT_STATUSES = new Set([502, 503, 504]);

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Resilient client-side API fetch helper:
 * - Always sends HTTP-only session cookies (`credentials: 'include'`) and disables stale caching
 * - Safely parses JSON only when `content-type` is JSON (never crashes with cryptic SyntaxError during HMR)
 * - Automatically retries once on transient network/502/503/504 hiccups
 * - Redirects cleanly to `/auth/login` when backend returns 401 Unauthorized (unless `skipAuthRedirect` is set)
 */
export async function apiFetch(url, options = {}) {
  const {
    retries = 1,
    retryDelayMs = 350,
    skipAuthRedirect = false,
    headers: customHeaders = {},
    ...fetchOptions
  } = options;

  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        credentials: 'include',
        cache: 'no-store',
        ...fetchOptions,
        headers: {
          Accept: 'application/json',
          ...customHeaders,
        },
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');

      // Retry transient gateway/dev-compile errors once
      if (TRANSIENT_STATUSES.has(res.status) && attempt < retries) {
        await delay(retryDelayMs);
        continue;
      }

      // If dev server returned an HTML error page during HMR rebuild, retry once before surfacing error
      if (!isJson && !res.ok && attempt < retries) {
        await delay(retryDelayMs);
        continue;
      }

      let data = null;
      if (isJson) {
        try {
          data = await res.json();
        } catch {
          data = null;
        }
      }

      if (res.status === 401 && !skipAuthRedirect && typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        if (!currentPath.startsWith('/auth/login')) {
          const isInterview = currentPath.startsWith('/interview');
          const nextParam = encodeURIComponent(currentPath + window.location.search);
          window.location.href = isInterview
            ? `/auth/login?mode=interview&next=${nextParam}&reason=session_expired`
            : `/auth/login?next=${nextParam}&reason=session_expired`;
        }
      }

      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          data,
          error:
            data?.error ||
            (res.status === 401
              ? 'Your session has expired. Please sign in again.'
              : res.status === 403
                ? 'You do not have permission to access this resource.'
                : `Server returned status ${res.status}. Please retry.`),
        };
      }

      return {
        ok: true,
        status: res.status,
        data: data ?? {},
        error: null,
      };
    } catch (err) {
      lastError = err;
      if (err?.name === 'AbortError') {
        return { ok: false, status: 0, data: null, error: null, aborted: true };
      }
      if (attempt < retries) {
        await delay(retryDelayMs);
        continue;
      }
    }
  }

  return {
    ok: false,
    status: 0,
    data: null,
    error:
      lastError?.message && lastError.message !== 'Failed to fetch'
        ? lastError.message
        : 'Connection interrupted while contacting the server. Please retry.',
  };
}

export default apiFetch;
