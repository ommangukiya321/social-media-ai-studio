const MAX_RECENT = 200;
const startedAt = Date.now();
const recent = [];
const providers = new Map();
const requests = { total: 0, errors5xx: 0, totalMs: 0 };

function providerEntry(provider, feature) {
  const key = `${provider}:${feature}`;
  if (!providers.has(key)) {
    providers.set(key, { provider, feature, count: 0, errors: 0, totalMs: 0, lastMs: null, lastAt: null });
  }
  return providers.get(key);
}

export function recordProviderTiming({ provider, feature, durationMs, ok = true }) {
  const ms = Math.round(Number(durationMs) || 0);
  const entry = providerEntry(provider, feature);
  entry.count += 1;
  entry.totalMs += ms;
  entry.lastMs = ms;
  entry.lastAt = new Date().toISOString();
  if (!ok) entry.errors += 1;
  return entry;
}

export function recordRequestTiming({ method, path, status, durationMs }) {
  const ms = Math.round(Number(durationMs) || 0);
  requests.total += 1;
  requests.totalMs += ms;
  if (status >= 500) requests.errors5xx += 1;
  recent.push({ method, path, status, durationMs: ms, at: new Date().toISOString() });
  if (recent.length > MAX_RECENT) recent.splice(0, recent.length - MAX_RECENT);
}

export function getMetricsSnapshot() {
  return {
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    requests: {
      total: requests.total,
      errors5xx: requests.errors5xx,
      avgMs: requests.total ? Math.round(requests.totalMs / requests.total) : 0,
    },
    providers: [...providers.values()].map((p) => ({
      ...p,
      avgMs: p.count ? Math.round(p.totalMs / p.count) : 0,
    })),
    recentRequests: [...recent].slice(-50).reverse(),
  };
}

export default { recordProviderTiming, recordRequestTiming, getMetricsSnapshot };
