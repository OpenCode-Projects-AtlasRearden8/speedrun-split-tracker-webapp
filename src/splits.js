import { formatTime } from './timer.js';

export function computeSegments(splits) {
  return splits.map((s, i) => ({
    index: i,
    splitNumber: i + 1,
    timeMs: s.timeMs,
    segmentMs: s.segmentMs,
  }));
}

export function computePersonalBest(runs, routeName) {
  const routeRuns = runs.filter((r) => r.routeName === routeName);
  if (routeRuns.length === 0) return null;
  routeRuns.sort((a, b) => a.totalMs - b.totalMs);
  return routeRuns[0];
}

export function computeGoldSplits(runs, routeName) {
  const routeRuns = runs.filter((r) => r.routeName === routeName);
  if (routeRuns.length === 0) return [];
  const maxLen = Math.max(...routeRuns.map((r) => r.splits.length), 0);
  const gold = [];
  for (let i = 0; i < maxLen; i++) {
    let best = null;
    routeRuns.forEach((r) => {
      const s = r.splits[i];
      if (s && (best === null || s.segmentMs < best)) best = s.segmentMs;
    });
    gold.push({ index: i, splitNumber: i + 1, segmentMs: best });
  }
  return gold;
}

export function splitDelta(currentMs, referenceMs) {
  if (referenceMs === null || referenceMs === undefined) return null;
  return currentMs - referenceMs;
}

export function formatDelta(deltaMs) {
  if (deltaMs === null || deltaMs === undefined) return '';
  const sign = deltaMs >= 0 ? '+' : '−';
  return `${sign}${formatTime(Math.abs(deltaMs))}`;
}

export function finishRun(routeName, splits, totalMs) {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    routeName: String(routeName || ''),
    date: new Date().toISOString(),
    splits: Array.isArray(splits) ? splits.map((s) => ({ ...s })) : [],
    totalMs: Number(totalMs || 0),
  };
}
