import assert from 'node:assert';
import {
  computePersonalBest,
  computeGoldSplits,
  formatDelta,
  finishRun,
} from '../src/splits.js';

const runs = [
  finishRun('Tutorial', [{ timeMs: 20000, segmentMs: 20000 }, { timeMs: 50000, segmentMs: 30000 }], 50000),
  finishRun('Tutorial', [{ timeMs: 15000, segmentMs: 15000 }, { timeMs: 35000, segmentMs: 20000 }], 35000),
  finishRun('Other', [{ timeMs: 10000, segmentMs: 10000 }], 10000),
];

const pb = computePersonalBest(runs, 'Tutorial');
assert.ok(pb, 'PB exists');
assert.equal(pb.totalMs, 35000, 'PB is fastest total');

const gold = computeGoldSplits(runs, 'Tutorial');
assert.equal(gold.length, 2, 'two gold segments');
assert.equal(gold[0].segmentMs, 15000, 'gold split 1 is min segment');
assert.equal(gold[1].segmentMs, 20000, 'gold split 2 is min segment');

assert.equal(computePersonalBest(runs, 'Missing'), null, 'no PB for unknown route');
assert.equal(computeGoldSplits(runs, 'Missing').length, 0, 'no gold for unknown route');

assert.equal(formatDelta(5000), '+0:05.00', 'positive delta');
assert.equal(formatDelta(-3000), '−0:03.00', 'negative delta');
assert.equal(formatDelta(null), '', 'null delta empty');

console.log('split tests passed');
