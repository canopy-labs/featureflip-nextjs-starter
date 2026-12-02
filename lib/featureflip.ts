import type { Adapter } from 'flags';
import type { Client, EvaluationContext } from '@openfeature/server-sdk';
import { OpenFeature } from '@openfeature/server-sdk';
import { FeatureflipProvider } from '@featureflip/openfeature-node';
import { createOpenFeatureAdapter } from '@flags-sdk/openfeature';

const sdkKey = process.env.FEATUREFLIP_SDK_KEY;

/** False until FEATUREFLIP_SDK_KEY is set. The page shows setup steps instead of live flags. */
export const isConfigured = Boolean(sdkKey);

/**
 * One OpenFeature client per server process, shared by every flag in flags.ts.
 *
 * The Featureflip provider downloads your flag rules once, keeps them current over a
 * streaming connection, and evaluates locally. A flag read is an in-memory lookup,
 * with no network call on the request path.
 */
async function connect(): Promise<Client> {
  await OpenFeature.setProviderAndWait(
    new FeatureflipProvider({
      sdkKey: sdkKey!,
      // Only needed to point at a non-production endpoint. Leave unset.
      baseUrl: process.env.FEATUREFLIP_BASE_URL || undefined,
    }),
  );
  return OpenFeature.getClient();
}

// Next.js loads this module more than once per server (instrumentation and each route
// bundle get their own copy), so the connection lives on globalThis, not in a module variable.
const shared = globalThis as typeof globalThis & { __featureflip?: Promise<Client> };

function sharedClient(): Promise<Client> {
  shared.__featureflip ??= connect().catch((err) => {
    shared.__featureflip = undefined; // let the next flag read retry
    throw err;
  });
  return shared.__featureflip;
}

const openFeature = createOpenFeatureAdapter(sharedClient);

/**
 * Connects to Featureflip when the server boots (called from instrumentation.ts).
 *
 * This has to happen outside any request. If the first page render opened the
 * connection instead, every later flag update would run inside that render's context,
 * where Next.js de-duplicates identical fetches, and the app would keep serving the
 * first value it saw.
 */
export async function connectFeatureflip(): Promise<void> {
  if (!isConfigured) return;
  try {
    await openFeature.client();
  } catch (err) {
    // Flags serve their defaults, and the first flag read retries the connection.
    console.warn('[featureflip] could not connect at startup:', err);
  }
}

/** Serves each flag's defaultValue. Used until an SDK key is configured. */
function defaultsOnly<T>(): Adapter<T, EvaluationContext> {
  return { decide: ({ defaultValue }) => defaultValue as T };
}

export const featureflip = {
  booleanValue: (): Adapter<boolean, EvaluationContext> =>
    isConfigured ? openFeature.booleanValue() : defaultsOnly<boolean>(),
  stringValue: (): Adapter<string, EvaluationContext> =>
    isConfigured ? openFeature.stringValue() : defaultsOnly<string>(),
  numberValue: (): Adapter<number, EvaluationContext> =>
    isConfigured ? openFeature.numberValue() : defaultsOnly<number>(),
};
