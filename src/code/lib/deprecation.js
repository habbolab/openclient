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
  deprecation = __name((version, message, skipFrames = 3) => {
    if (deprecationState.quiet || warnings.has(message)) return;
    let stack = new Error().stack;
    let text = `${message}
Deprecated since v${version}`;
    let useGroup = typeof console.groupCollapsed == "function" && !deprecationState.noColor;
    if (typeof stack > "u") {
      console.warn("PixiJS Deprecation Warning: ", text);
    } else {
      stack = stack
        .split(
          `
`,
        )
        .splice(skipFrames).join(`
`);
      if (useGroup) {
        console.groupCollapsed(
          "%cPixiJS Deprecation Warning: %c%s",
          "color:#614108;background:#fffbe6",
          "font-weight:normal;color:#614108;background:#fffbe6",
          text,
        );
        console.warn(stack);
        console.groupEnd();
      } else {
        console.warn("PixiJS Deprecation Warning: ", text);
        console.warn(stack);
      }
    }
    warnings.add(message);
  }, "deprecation");
  Object.defineProperties(deprecation, {
    quiet: {
      get: __name(() => deprecationState.quiet, "get"),
      set: __name((value) => {
        deprecationState.quiet = value;
      }, "set"),
      enumerable: true,
      configurable: false,
    },
    noColor: {
      get: __name(() => deprecationState.noColor, "get"),
      set: __name((value) => {
        deprecationState.noColor = value;
      }, "set"),
      enumerable: true,
      configurable: false,
    },
  });
});
