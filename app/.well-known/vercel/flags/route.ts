import { createFlagsDiscoveryEndpoint, getProviderData } from 'flags/next';
import * as flags from '@/flags';

/**
 * Lists this app's flags for the Vercel Toolbar's Flags Explorer, so you can override
 * them in your own browser while testing. Requests are verified: anyone else gets a 401.
 */
export const GET = createFlagsDiscoveryEndpoint(() => getProviderData(flags));
