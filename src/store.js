const PREFIX = 'srt:';

export function createStore(storage) {
  const backend = storage || (typeof localStorage !== 'undefined' ? localStorage : null);

  function keyFor(routeName) {
    return `${PREFIX}runs:${String(routeName)}`;
  }

  function metaKey() {
    return `${PREFIX}meta`;
  }

  function saveRun(routeName, run) {
    if (!backend) return false;
    const runs = loadRuns(routeName);
    runs.push(run);
    runs.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (runs.length > 50) runs.length = 50;
    backend.setItem(keyFor(routeName), JSON.stringify(runs));
    return true;
  }

  function loadRuns(routeName) {
    if (!backend) return [];
    try {
      const raw = backend.getItem(keyFor(routeName));
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function allRuns() {
    if (!backend) return [];
    const out = [];
    for (let i = 0; i < backend.length; i++) {
      const k = backend.key(i);
      if (k && k.startsWith(`${PREFIX}runs:`)) {
        try {
          const runs = JSON.parse(backend.getItem(k));
          out.push(...runs);
        } catch (e) {}
      }
    }
    return out;
  }

  function removeRun(routeName, runId) {
    if (!backend) return false;
    const runs = loadRuns(routeName).filter((r) => r.id !== runId);
    backend.setItem(keyFor(routeName), JSON.stringify(runs));
    return true;
  }

  function clear(routeName) {
    if (!backend) return false;
    backend.removeItem(keyFor(routeName));
    return true;
  }

  function exportJSON() {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      runs: allRuns(),
    };
    return JSON.stringify(data, null, 2);
  }

  function importJSON(jsonText) {
    const data = JSON.parse(jsonText);
    const runs = Array.isArray(data.runs) ? data.runs : [];
    const byRoute = new Map();
    runs.forEach((r) => {
      const route = String(r.routeName || 'untitled');
      if (!byRoute.has(route)) byRoute.set(route, []);
      byRoute.get(route).push(r);
    });
    for (const [route, routeRuns] of byRoute.entries()) {
      const sorted = routeRuns.sort((a, b) => new Date(b.date) - new Date(a.date));
      backend.setItem(keyFor(route), JSON.stringify(sorted));
    }
    return { imported: runs.length };
  }

  return { saveRun, loadRuns, allRuns, removeRun, clear, exportJSON, importJSON };
}
