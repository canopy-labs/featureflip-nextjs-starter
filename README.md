# Next.js + Featureflip starter

A Next.js App Router app with [Featureflip](https://featureflip.io) feature flags already wired in. Flags are evaluated in Server Components through the [Flags SDK](https://flags-sdk.dev) and its OpenFeature adapter, so the HTML already carries the right variation on the first paint and React hydrates without a mismatch warning.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fcanopy-labs%2Ffeatureflip-nextjs-starter&env=FEATUREFLIP_SDK_KEY&envDescription=A%20server%20SDK%20key%20from%20your%20Featureflip%20dashboard&envLink=https%3A%2F%2Ffeatureflip.io%2Fdocs%2Fsdks%2Foverview%2F%23sdk-keys&project-name=featureflip-nextjs-starter&repository-name=featureflip-nextjs-starter)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/canopy-labs/featureflip-nextjs-starter)

## What's in it

- `flags.ts` declares two flags, a boolean (`promo-banner`) and a string (`hero-headline`). Each one is a typed function you `await` from any Server Component, Route Handler or Server Action.
- `lib/featureflip.ts` connects the Flags SDK to Featureflip's OpenFeature provider. The provider downloads your flag rules once, keeps them current over a streaming connection, and evaluates every flag in memory. Reading a flag never makes a network call on the request path.
- `instrumentation.ts` opens the Featureflip connection when the server boots, before any request arrives. Keep it if you copy this setup into your own app (see [How it works](#how-it-works)).
- `proxy.ts` gives each visitor a stable ID in a cookie, so a percentage rollout keeps showing the same person the same variation.
- `app/.well-known/vercel/flags/route.ts` lists the flags for the Vercel Toolbar's Flags Explorer, where you can override them in your own browser while testing.

Without an SDK key the app still runs. Every flag serves its default and the page tells you what to set.

## Get started

### 1. Get a server SDK key

[Create a free Featureflip account](https://app.featureflip.io/signup?utm_source=nextjs-starter&utm_medium=template). The free plan covers one project and 10 flags, enough for this starter. Open **SDK Keys** in the dashboard and copy the **server** key for the environment you want this app to read.

Don't give it a `NEXT_PUBLIC_` prefix. That would bundle the key into the JavaScript every visitor downloads.

### 2. Deploy, or run it locally

Click **Deploy with Vercel** or **Deploy to Netlify** above and paste the key when it asks for `FEATUREFLIP_SDK_KEY`.

To run it on your machine instead:

```bash
npx create-next-app@latest my-app --example https://github.com/canopy-labs/featureflip-nextjs-starter
cd my-app
cp .env.example .env.local   # then paste your key into FEATUREFLIP_SDK_KEY
npm run dev
```

Open http://localhost:3000.

### 3. Create the two flags

In the Featureflip dashboard:

1. **`promo-banner`**: a boolean flag. A new boolean flag serves `false` even when it's switched on, so open its **Environments** tab, set the default variation to **true**, then switch it on. Reload the page and the banner appears.
2. **`hero-headline`**: a string flag with two or three headlines as its variations. Split them by percentage, then open the page in a private window to land in a different bucket. The headline you see stays the same across reloads.

Then try a targeting rule on `country`. The app sends it with every evaluation, and on Vercel it's filled in from the visitor's IP.

## How it works

Only the provider setup is specific to Featureflip, and the rest is ordinary Flags SDK code.

```ts
// lib/featureflip.ts
const openFeature = createOpenFeatureAdapter(async () => {
  await OpenFeature.setProviderAndWait(
    new FeatureflipProvider({ sdkKey: process.env.FEATUREFLIP_SDK_KEY! }),
  );
  return OpenFeature.getClient();
});
```

```ts
// flags.ts
export const showPromoBanner = flag<boolean, EvaluationContext>({
  key: 'promo-banner',
  adapter: featureflip.booleanValue(),
  identify,
  defaultValue: false,
});
```

```tsx
// app/page.tsx
const promoBanner = await showPromoBanner();
```

The `identify` function builds the evaluation context from the request: the visitor's ID as `targetingKey` (Featureflip reads it as the user ID) and `country` as an attribute. Add whatever your targeting rules need, such as a plan, a team ID or an email domain. Once you have auth, swap the cookie for your real user ID.

Connect at startup, from `instrumentation.ts`, and never for the first time inside a page render. The SDK fetches a changed flag from inside its stream handler, and that handler keeps the context of whatever opened the stream. Open it during a render and Next.js treats every later fetch as part of that one request and hands back the response it already has. Your app would serve the values from the first page load until the next deploy. Next.js also loads `lib/featureflip.ts` once per bundle, which is why the connection lives on `globalThis`.

If Featureflip can't be reached, or a flag doesn't exist yet, the Flags SDK serves the `defaultValue` you declared, so give each flag the value you'd want users to get during an outage.

## Taking it further

- **Live updates on an open page.** Server evaluation gives a correct first paint, but a flag flipped in the dashboard reaches the page on the next request. For a kill switch that has to reach an open tab, add [`@featureflip/react`](https://featureflip.io/docs/sdks/react/) with a client-side key and seed it with the server's values. [Feature flags in Next.js](https://featureflip.io/blog/feature-flags-in-nextjs/) walks through it.
- **Other OpenFeature code.** The provider here is a normal OpenFeature server provider, so code that already uses `@openfeature/server-sdk` can share it. See [OpenFeature with Featureflip](https://featureflip.io/docs/integrations/openfeature/).
- **The Node SDK directly.** If you'd rather skip the Flags SDK, [`@featureflip/node`](https://featureflip.io/docs/sdks/nodejs/) gives you `boolVariation('promo-banner', context, false)` and friends.

## License

MIT
