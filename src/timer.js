export function createTimer() {
  let running = false;
  let startedAt = 0;
  let elapsed = 0;
  let splits = [];
  let routeName = '';

  function now() {
    return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  }

  function getElapsed() {
    if (!running) return elapsed;
    return elapsed + (now() - startedAt);
  }

  function start() {
    if (running) return false;
    running = true;
    startedAt = now();
    return true;
  }

  function pause() {
    if (!running) return false;
    elapsed = getElapsed();
    running = false;
    startedAt = 0;
    return true;
  }

  function toggle() {
    return running ? pause() : start();
  }

  function reset() {
    running = false;
    startedAt = 0;
    elapsed = 0;
    splits = [];
    return true;
  }

  function split() {
    const timeMs = getElapsed();
    const previous = splits.length ? splits[splits.length - 1].timeMs : 0;
    const entry = {
      splitNumber: splits.length + 1,
      timeMs,
      segmentMs: timeMs - previous,
    };
    splits.push(entry);
    return entry;
  }

  function getSplits() {
    return splits.map((s) => ({ ...s }));
  }

  function isRunning() {
    return running;
  }

  function setRouteName(name) {
    routeName = String(name || '');
  }

  function getRouteName() {
    return routeName;
  }

  function serialize() {
    return { running, elapsed, startedAt, splits: getSplits(), routeName };
  }

  function deserialize(data) {
    if (!data) return;
    running = !!data.running;
    elapsed = Number(data.elapsed || 0);
    startedAt = Number(data.startedAt || 0);
    splits = Array.isArray(data.splits) ? data.splits.map((s) => ({ ...s })) : [];
    routeName = String(data.routeName || '');
  }

  return {
    start,
    pause,
    toggle,
    reset,
    split,
    getElapsed,
    getSplits,
    isRunning,
    setRouteName,
    getRouteName,
    serialize,
    deserialize,
  };
}

export function formatTime(ms) {
  const total = Math.max(0, Math.round(Number(ms) || 0));
  const minutes = Math.floor(total / 60000);
  const seconds = Math.floor((total % 60000) / 1000);
  const centiseconds = Math.floor((total % 1000) / 10);
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
}
