/**
 * blockfrostLimiter.ts
 * Small, permissive rate limiter to avoid accidental 429s when hitting Blockfrost
 * from development or CI machines. This is not a full rate-limiter for production
 * but prevents accidental rapid-fire calls across all services.
 */

let lastCall = 0;
const minDelay = 150; // ms ~ ~7 calls/sec

export async function enforceRateLimit() {
  const now = Date.now();
  const since = now - lastCall;
  if (since < minDelay) {
    const wait = minDelay - since;
    await new Promise((res) => setTimeout(res, wait));
  }
  lastCall = Date.now();
}

export default { enforceRateLimit };
