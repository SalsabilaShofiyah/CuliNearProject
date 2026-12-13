export function loadConfig(env = process.env) {
  const trim = (u) => (u || '').replace(/\/+$/, '');
  return {
    port: Number(env.PORT) || 3000,
    culinearUrl: trim(env.CULINEAR_API_URL || 'https://thedeadliners.stei.site/api'),
    berangkatpas: {
      url: trim(env.BERANGKATPAS_URL || 'https://tubesenamsks.stei.site'),
      key: env.BERANGKATPAS_API_KEY || '',
      timeoutMs: 8000,
      freshMs: 15 * 60 * 1000,
      staleMs: 24 * 60 * 60 * 1000,
    },
    stepsafe: {
      url: trim(env.STEPSAFE_URL || 'https://stepsafe.stei.fun/api'),
      key: env.STEPSAFE_API_KEY || '',
      timeoutMs: 6000,
      freshMs: 15 * 60 * 1000,
      staleMs: 6 * 60 * 60 * 1000,
      radiusM: 300,
    },
    katalog: { timeoutMs: 5000, freshMs: 5 * 60 * 1000, staleMs: 24 * 60 * 60 * 1000 },
    requireAuth: String(env.REQUIRE_AUTH ?? 'true') !== 'false',
    rateLimitPerMin: Number(env.RATE_LIMIT_PER_MIN) || 30,
  };
}
