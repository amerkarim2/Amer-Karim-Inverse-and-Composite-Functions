# Amer Karim · Inverse and Composite Functions

`f(g(x))` and `g(f(x))` side by side, the inverse of a function at a value, and the check that a function and its inverse land back where they started. In Arabic.

**Live:** https://amerkarim2.github.io/Amer-Karim-Inverse-and-Composite-Functions/

## What it does

1. **Composition.** Pick two functions and a value, and the page shows `g(x)`, then `f(g(x))`, then `f(x)`, then `g(f(x))`. The two orders give different answers, which is the point of the card.
2. **The inverse at a value.** Give `b` and get `f⁻¹(b)`, the rule that produced it, and `f(f⁻¹(b))` to show it comes back to `b`.
3. **All five functions.** `2x + 3`, `x³`, `eˣ`, `x²` restricted to `x ≥ 0`, and `1/x`, each with its inverse rule and its round trip at a chosen value.

Each function carries its own domain: the square root of a negative number, the logarithm of zero or a negative number, and a division by zero are all refused with an Arabic message instead of returning `NaN`.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Functions.apply('linear', 5)             // 13
Functions.inverseAt('linear', 13)        // 5
Functions.compose('linear', 'cube', 2)   // f(g(x)) = 19, g(f(x)) = 343
Functions.roundTrip('exp', 2)            // inverse 0.693, back to 2, gap 0
```

Every refusal throws with an Arabic message the page shows as it is: a non-numeric value, the logarithm of zero or a negative, the square root of a negative, a division by zero, and an unknown function.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: the linear function and its inverse, the exponential and the logarithm, the cube root on a negative number, the restricted square and its square root, composition keeping the order straight, the undo check and the round trip, all five functions round tripping, seven refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without a second copy of the functions.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
