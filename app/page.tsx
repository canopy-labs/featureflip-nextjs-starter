import { cookies, headers } from 'next/headers';
import { heroHeadline, showPromoBanner } from '@/flags';
import { isConfigured } from '@/lib/featureflip';
import { evaluationContext } from '@/lib/visitor';

const SIGNUP_URL =
  'https://app.featureflip.io/signup?utm_source=nextjs-starter&utm_medium=template';
const REPO_URL = 'https://github.com/canopy-labs/featureflip-nextjs-starter';

/** Identifiers stay as typed when a browser translates the page. */
function Code({ children }: { children: React.ReactNode }) {
  return <code translate="no">{children}</code>;
}

export default async function Home() {
  // Both reads share one evaluation context and one in-memory copy of your flag rules.
  const [promoBanner, headline] = await Promise.all([showPromoBanner(), heroHeadline()]);
  const context = evaluationContext(await cookies(), await headers());

  const rows = [
    { key: showPromoBanner.key, type: 'boolean', value: String(promoBanner) },
    { key: heroHeadline.key, type: 'string', value: headline },
  ];

  return (
    <>
      {promoBanner && (
        <div className="banner" role="status">
          <strong>promo-banner is on.</strong> The server rendered this banner, so it was in the
          HTML before any JavaScript loaded.
        </div>
      )}

      <main className="page">
        <header className="hero">
          <p className="eyebrow">Next.js + Featureflip</p>
          <h1>{headline}</h1>
          <p className="lede">
            This page reads two Featureflip flags in a Server Component, through the Flags SDK and
            OpenFeature. Change either flag in your dashboard, then reload.
          </p>
        </header>

        <section className="card" aria-labelledby="status-heading">
          <h2 id="status-heading">
            <span className={isConfigured ? 'dot dot-on' : 'dot dot-off'} aria-hidden="true" />
            {isConfigured ? 'Reading Live Flags' : 'No SDK Key Yet'}
          </h2>
          {isConfigured ? (
            <p>
              Flag rules came down once when this server started and stay current over a streaming
              connection. Each read below was a lookup in memory.
            </p>
          ) : (
            <p>
              Every flag is serving its default. Add a server SDK key as{' '}
              <Code>FEATUREFLIP_SDK_KEY</Code> and restart. On Vercel that means Settings →
              Environment Variables, then redeploy.
            </p>
          )}

          <table>
            <thead>
              <tr>
                <th scope="col">Flag</th>
                <th scope="col">Type</th>
                <th scope="col">Value served</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <td>
                    <Code>{row.key}</Code>
                  </td>
                  <td>{row.type}</td>
                  <td className="value">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="context">
            Evaluated for visitor <Code>{String(context.targetingKey).slice(0, 8)}</Code>, country{' '}
            <Code>{String(context.country)}</Code>.
          </p>
        </section>

        <section className="card" aria-labelledby="try-heading">
          <h2 id="try-heading">Try It</h2>
          <ol className="steps">
            <li>
              In Featureflip, create a boolean flag with the key <Code>promo-banner</Code>. On its
              Environments tab, set the default variation to <em>true</em> and switch the flag on.
              Reload this page and the banner appears.
            </li>
            <li>
              Create a string flag, <Code>hero-headline</Code>, with two or three headlines as its
              variations. Split them by percentage. Open this page in a private window to land in a
              different bucket.
            </li>
            <li>
              Add a targeting rule on <Code>country</Code>, which this app sends with every
              evaluation. Vercel fills it in from the visitor&apos;s IP.
            </li>
            <li>
              Declare your own flags in <Code>flags.ts</Code>. Each one is a typed function you
              await from any Server Component, Route Handler or Server Action.
            </li>
          </ol>
        </section>

        <footer className="footer">
          <a href={SIGNUP_URL}>Create a free Featureflip account</a>
          <a href="https://featureflip.io/docs/integrations/openfeature/">OpenFeature docs</a>
          <a href={REPO_URL}>Source on GitHub</a>
        </footer>
      </main>
    </>
  );
}
