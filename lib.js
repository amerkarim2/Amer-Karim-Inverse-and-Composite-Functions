/*
 * Inverse and composite functions: where a value lands, and whether two functions undo each other.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Functions = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LIST = [
    {
      key: 'linear', label: 'f(x) = 2x + 3', text: '2x + 3',
      f: function (x) { return 2 * x + 3; },
      inverseText: '(x − 3) / 2',
      inv: function (y) { return (y - 3) / 2; },
      domain: 'all'
    },
    {
      key: 'cube', label: 'f(x) = x³', text: 'x³',
      f: function (x) { return x * x * x; },
      inverseText: 'الجدور التكعيبية',
      inv: function (y) { return Math.cbrt(y); },
      domain: 'all'
    },
    {
      key: 'exp', label: 'f(x) = eˣ', text: 'eˣ',
      f: function (x) { return Math.exp(x); },
      inverseText: 'ln x',
      inv: function (y) {
        if (y <= 0) fail('اللوغاريتم مش معرّف عند الصفر أو الأعداد السالبة');
        return Math.log(y);
      },
      domain: 'all'
    },
    {
      key: 'sqrt', label: 'f(x) = x² لـ x ≥ 0', text: 'x² (x ≥ 0)',
      f: function (x) {
        if (x < 0) fail('الدالة معرّفة عند x ≥ 0 بس');
        return x * x;
      },
      inverseText: '√x',
      inv: function (y) {
        if (y < 0) fail('الجدر التربيعي مش معرّف عند الأعداد السالبة');
        return Math.sqrt(y);
      },
      domain: 'nonNegative'
    },
    {
      key: 'recip', label: 'f(x) = 1/x', text: '1/x',
      f: function (x) {
        if (Math.abs(x) < 1e-12) fail('الدالة 1/x مش معرّفة عند الصفر');
        return 1 / x;
      },
      inverseText: '1/x',
      inv: function (y) {
        if (Math.abs(y) < 1e-12) fail('الدالة 1/x مش معرّفة عند الصفر');
        return 1 / y;
      },
      domain: 'notZero'
    }
  ];

  function fail(message) {
    throw new Error(message);
  }

  function byKey(key) {
    for (var i = 0; i < LIST.length; i += 1) {
      if (LIST[i].key === key) return LIST[i];
    }
    fail('الدالة غير معروفة: ' + key);
  }

  function number(value, message) {
    var v = Number(value);
    if (!isFinite(v)) fail(message);
    return v;
  }

  function apply(key, x) {
    var item = byKey(key);
    var v = number(x, 'القيمة لازم تكون رقم');
    return item.f(v);
  }

  function inverseAt(key, y) {
    var item = byKey(key);
    var v = number(y, 'القيمة لازم تكون رقم');
    return item.inv(v);
  }

  // f(g(x)) and g(f(x)) for two functions and one value.
  function compose(fKey, gKey, x) {
    var v = number(x, 'القيمة لازم تكون رقم');
    var inner = apply(gKey, v);
    var outer = apply(fKey, inner);
    var inner2 = apply(fKey, v);
    var outer2 = apply(gKey, inner2);
    return { fOfG: outer, gOfF: outer2, inner: inner, inner2: inner2 };
  }

  // Does one function undo the other at this value, and how far off is it?
  function undoCheck(fKey, gKey, x) {
    var r = compose(fKey, gKey, x);
    return { value: x, after: r.fOfG, gap: Math.abs(r.fOfG - x) };
  }

  // f applied to its own inverse, which should give the number back.
  function roundTrip(key, x) {
    var v = number(x, 'القيمة لازم تكون رقم');
    var back = inverseAt(key, v);
    var again = apply(key, back);
    return { forward: v, inverse: back, again: again, gap: Math.abs(again - v) };
  }

  return {
    list: LIST,
    byKey: byKey,
    apply: apply,
    inverseAt: inverseAt,
    compose: compose,
    undoCheck: undoCheck,
    roundTrip: roundTrip
  };
});
