function nextPow2(value) {
  value += value === 0 ? 1 : 0;
  --value;
  value |= value >>> 1;
  value |= value >>> 2;
  value |= value >>> 4;
  value |= value >>> 8;
  value |= value >>> 16;
  return value + 1;
}
function isPow2(value) {
  return !(value & (value - 1)) && !!value;
}
var initPow2 = __esm(() => {
  "use strict";

  __name(nextPow2, "nextPow2");
  __name(isPow2, "isPow2");
});
