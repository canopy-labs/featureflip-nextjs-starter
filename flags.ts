import { dedupe, flag } from 'flags/next';
import type { EvaluationContext } from '@openfeature/server-sdk';
import { featureflip } from '@/lib/featureflip';
import { evaluationContext } from '@/lib/visitor';

// Export only flags from this file: the Flags Explorer endpoint lists every export.

/** `dedupe` builds the evaluation context once per request, however many flags read it. */
const identify = dedupe(({ cookies, headers }) => evaluationContext(cookies, headers));

/** Boolean flag. Turn it on in Featureflip and the banner appears on the next request. */
export const showPromoBanner = flag<boolean, EvaluationContext>({
  key: 'promo-banner',
  description: 'Shows the announcement banner at the top of the page',
  adapter: featureflip.booleanValue(),
  identify,
  defaultValue: false,
  options: [
    { value: false, label: 'Hidden' },
    { value: true, label: 'Shown' },
  ],
});

/** String flag. Give it a few variations and roll them out by percentage. */
export const heroHeadline = flag<string, EvaluationContext>({
  key: 'hero-headline',
  description: 'Headline copy for the hero section',
  adapter: featureflip.stringValue(),
  identify,
  defaultValue: 'Ship it dark, switch it on later',
});
