function nextPow2(i) {
  i += i === 0 ? 1 : 0;
  --i;
  i |= i >>> 1;
  i |= i >>> 2;
  i |= i >>> 4;
  i |= i >>> 8;
  i |= i >>> 16;
  return i + 1;
}
function isPow2(i) {
  return !(i & (i - 1)) && !!i;
}
var initPow2 = __esm(() => {
  "use strict";

  __name(nextPow2, "nextPow2");
  __name(isPow2, "isPow2");
});
