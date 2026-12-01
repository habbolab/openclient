function multiplyColors(i, e) {
  return i === whiteBgr ? e : e === whiteBgr ? i : multiplyHexColors(i, e);
}
var whiteBgr;
var initMultiplyColors = __esm(() => {
  "use strict";

  initMultiplyHexColors();
  whiteBgr = 16777215;
  __name(multiplyColors, "multiplyColors");
});
