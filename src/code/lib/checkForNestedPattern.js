function checkForNestedPattern(i) {
  if (i.length <= 2) return true;
  let e = i.map((d) => d.area).sort((d, c) => c - d);
  let [t, r] = e;
  let a = e[e.length - 1];
  let s = t / r;
  let o = r / a;
  return !(s > 3 && o < 2);
}
var initCheckForNestedPattern = __esm(() => {
  "use strict";

  __name(checkForNestedPattern, "checkForNestedPattern");
});
