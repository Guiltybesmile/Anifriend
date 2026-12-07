import { HttpResponse, type HttpInterceptorFn } from '@angular/common/http';
import { of, timer, throwError } from 'rxjs';
import { switchMap, tap, retry, timeout } from 'rxjs/operators';

// ─── Jikan API Interceptor ───
// Layer 2: Cache (5 min TTL)
// Layer 3: Throttle (400ms between requests)
// Layer 4: Retry with exponential backoff for 429/5xx and timeout

const cache = new Map<string, { t: number; res: HttpResponse<unknown> }>();
const TTL = 5 * 60_000; // 5 minutes
let lastCall = 0;

export const jikanInterceptor: HttpInterceptorFn = (req, next) => {
  // Only intercept Jikan API GET requests
  if (req.method !== 'GET' || !req.url.includes('api.jikan.moe')) {
    return next(req);
  }

  // Layer 2: Cache check
  const hit = cache.get(req.urlWithParams);
  if (hit && Date.now() - hit.t < TTL) {
    return of(hit.res.clone());
  }

  // Layer 3: Throttle — ensure minimum 400ms gap
  const now = Date.now();
  const wait = Math.max(0, lastCall + 400 - now);
  lastCall = now + wait;

  return timer(wait).pipe(
    switchMap(() => next(req).pipe(timeout(8000))),
    // Layer 4: Retry with exponential backoff
    retry({
      count: 2,
      delay: (err: any, retryCount: number) => {
        if (err.name === 'TimeoutError' || err.status === 429 || err.status >= 500) {
          return timer(1000 * Math.pow(2, retryCount));
        }
        return throwError(() => err);
      },
    }),
    // Cache successful responses
    tap(event => {
      if (event instanceof HttpResponse) {
        cache.set(req.urlWithParams, { t: Date.now(), res: event });

        // Prune old entries if cache grows too large
        if (cache.size > 200) {
          const cutoff = Date.now() - TTL;
          for (const [key, val] of cache) {
            if (val.t < cutoff) cache.delete(key);
          }
        }
      }
    }),
  );
};
