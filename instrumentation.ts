/** Runs once when the Next.js server starts. */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { connectFeatureflip } = await import('@/lib/featureflip');
    await connectFeatureflip();
  }
}
