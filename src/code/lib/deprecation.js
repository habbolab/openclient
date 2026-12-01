var warnings;
var v8_0_0;
var v8_3_4;
var v8_21_0;
var v8_22_0;
var deprecationState;
var deprecation;
var initDeprecation = __esm(() => {
  "use strict";

  warnings = new Set();
  v8_0_0 = "8.0.0";
  v8_3_4 = "8.3.4";
  v8_21_0 = "8.21.0";
  v8_22_0 = "8.22.0";
  deprecationState = { quiet: false, noColor: false };
  deprecation = __name((i, e, t = 3) => {
    if (deprecationState.quiet || warnings.has(e)) return;
    let r = new Error().stack;
    let a = `${e}
Deprecated since v${i}`;
    let s = typeof console.groupCollapsed == "function" && !deprecationState.noColor;
    if (typeof r > "u") {
      console.warn("PixiJS Deprecation Warning: ", a);
    } else {
      r = r
        .split(
          `
`,
        )
        .splice(t).join(`
`);
      if (s) {
        console.groupCollapsed(
          "%cPixiJS Deprecation Warning: %c%s",
          "color:#614108;background:#fffbe6",
          "font-weight:normal;color:#614108;background:#fffbe6",
          a,
        );
        console.warn(r);
        console.groupEnd();
      } else {
        console.warn("PixiJS Deprecation Warning: ", a);
        console.warn(r);
      }
    }
    warnings.add(e);
  }, "deprecation");
  Object.defineProperties(deprecation, {
    quiet: {
      get: __name(() => deprecationState.quiet, "get"),
      set: __name((i) => {
        deprecationState.quiet = i;
      }, "set"),
      enumerable: true,
      configurable: false,
    },
    noColor: {
      get: __name(() => deprecationState.noColor, "get"),
      set: __name((i) => {
        deprecationState.noColor = i;
      }, "set"),
      enumerable: true,
      configurable: false,
    },
  });
});
