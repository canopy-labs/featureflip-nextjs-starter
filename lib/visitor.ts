import type { EvaluationContext } from '@openfeature/server-sdk';

/** Cookie that gives each browser a stable ID, so percentage rollouts stay sticky. */
export const VISITOR_COOKIE = 'ff-visitor-id';

/** Carries a freshly minted ID to the page on the visitor's first request, before the cookie exists. */
export const VISITOR_HEADER = 'x-ff-visitor-id';

type CookieReader = { get(name: string): { value: string } | undefined };
type HeaderReader = { get(name: string): string | null };

/**
 * Who the flags are evaluated for. `targetingKey` becomes the Featureflip user ID, and
 * every other field is an attribute your targeting rules can match on.
 */
export function evaluationContext(cookies: CookieReader, headers: HeaderReader): EvaluationContext {
  return {
    targetingKey:
      cookies.get(VISITOR_COOKIE)?.value ?? headers.get(VISITOR_HEADER) ?? 'anonymous',
    // Set by Vercel on every request. Try a targeting rule on it, e.g. country is one of DE, FR.
    country: headers.get('x-vercel-ip-country') ?? 'unknown',
  };
}
