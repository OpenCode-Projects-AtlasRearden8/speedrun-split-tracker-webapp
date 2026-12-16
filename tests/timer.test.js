import assert from 'node:assert';
import { createTimer, formatTime } from '../src/timer.js';

const t = createTimer();

assert.equal(t.isRunning(), false, 'starts not running');
assert.equal(t.getElapsed(), 0, 'elapsed starts at 0');
assert.equal(t.getSplits().length, 0, 'no splits initially');

assert.equal(t.start(), true, 'start returns true');
assert.equal(t.isRunning(), true, 'running after start');
assert.equal(t.start(), false, 'start while running returns false');

const first = t.getElapsed();
assert.ok(first > 0, 'elapsed grows while running');

assert.equal(t.pause(), true, 'pause returns true');
assert.equal(t.isRunning(), false, 'not running after pause');
const paused = t.getElapsed();
assert.equal(t.pause(), false, 'pause while stopped returns false');
assert.equal(t.getElapsed(), paused, 'elapsed holds while paused');

t.start();
t.pause();
assert.ok(t.getElapsed() >= paused, 'accumulates across sessions');

t.split();
assert.equal(t.getSplits().length, 1, 'one split recorded');
assert.equal(t.getSplits()[0].splitNumber, 1, 'split numbered 1');
assert.ok(t.getSplits()[0].segmentMs >= 0, 'segment non-negative');

t.split();
assert.equal(t.getSplits().length, 2, 'two splits recorded');

t.reset();
assert.equal(t.isRunning(), false, 'not running after reset');
assert.equal(t.getElapsed(), 0, 'elapsed reset to 0');
assert.equal(t.getSplits().length, 0, 'splits cleared after reset');

assert.equal(formatTime(0), '0:00.00', 'zero formats');
assert.equal(formatTime(61050), '1:01.05', 'formats minutes:seconds.centiseconds');
assert.equal(formatTime(123456), '2:03.45', 'formats >1 minute');
assert.equal(formatTime(-5000), '0:00.00', 'negative clamps to zero');

console.log('timer tests passed');
