function multiplyColors(colorA, colorB) {
  return colorA === whiteBgr ? colorB : colorB === whiteBgr ? colorA : multiplyHexColors(colorA, colorB);
}
var whiteBgr;
var initMultiplyColors = __esm(() => {
  "use strict";

  initMultiplyHexColors();
  whiteBgr = 16777215;
  __name(multiplyColors, "multiplyColors");
});
