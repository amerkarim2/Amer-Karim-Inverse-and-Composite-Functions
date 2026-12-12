import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import F from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('the linear function and its inverse undo each other', () => {
  assert.equal(F.apply('linear', 5), 13);
  assert.equal(F.inverseAt('linear', 13), 5);
  assert.equal(F.inverseAt('linear', -1), -2);
});

test('the exponential and the logarithm are a pair', () => {
  assert.ok(near(F.apply('exp', 1), Math.E, 1e-12));
  assert.ok(near(F.inverseAt('exp', Math.E), 1, 1e-12));
  assert.ok(near(F.apply('exp', 0), 1, 1e-12));
});

test('the cube root undoes the cube, including negative numbers', () => {
  assert.equal(F.apply('cube', -2), -8);
  assert.equal(F.inverseAt('cube', -8), -2);
});

test('the square on a restricted domain inverts to the square root', () => {
  assert.equal(F.apply('sqrt', 3), 9);
  assert.equal(F.inverseAt('sqrt', 9), 3);
});

test('composing two functions keeps the order straight', () => {
  const r = F.compose('linear', 'cube', 2);
  assert.equal(r.inner, 8);
  assert.equal(r.fOfG, 19);
  assert.equal(r.inner2, 7);
  assert.equal(r.gOfF, 343);
});

test('the undo check measures how far the result lands from the start', () => {
  const good = F.undoCheck('linear', 'linear', 4);
  assert.ok(good.gap > 0, 'a function composed with itself is not the identity');
  const pair = F.roundTrip('exp', 3);
  assert.ok(near(pair.again, 3, 1e-12));
  assert.ok(pair.gap < 1e-12);
});

test('every function in the list round trips through its own inverse', () => {
  [['linear', 2], ['cube', 2], ['exp', 2], ['sqrt', 2], ['recip', 2]].forEach((pair) => {
    const r = F.roundTrip(pair[0], pair[1]);
    assert.ok(near(r.again, pair[1], 1e-9), pair[0]);
  });
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => F.apply('exp', 'x'), /القيمة لازم تكون رقم/);
  assert.throws(() => F.inverseAt('exp', 0), /اللوغاريتم مش معرّف/);
  assert.throws(() => F.inverseAt('exp', -2), /اللوغاريتم مش معرّف/);
  assert.throws(() => F.apply('sqrt', -1), /معرّفة عند x ≥ 0 بس/);
  assert.throws(() => F.inverseAt('sqrt', -4), /الجدر التربيعي مش معرّف/);
  assert.throws(() => F.apply('recip', 0), /مش معرّفة عند الصفر/);
  assert.throws(() => F.byKey('nope'), /الدالة غير معروفة/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Functions);
  assert.equal(sandbox.Functions.apply('linear', 1), 5);
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('Functions.compose'));
  assert.ok(pageSource.includes('Functions.apply'));
  assert.ok(pageSource.includes('Functions.roundTrip'));
  assert.ok(pageSource.includes('Functions.list'));
  assert.ok(!/Math\.cbrt/.test(pageSource), 'the page must not carry its own copy of the functions');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
