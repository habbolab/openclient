function color32BitToUniform(abgr, out, offset) {
  let alpha = ((abgr >> 24) & 255) / 255;
  out[offset++] = ((abgr & 255) / 255) * alpha;
  out[offset++] = (((abgr >> 8) & 255) / 255) * alpha;
  out[offset++] = (((abgr >> 16) & 255) / 255) * alpha;
  out[offset++] = alpha;
}
var initColor32BitToUniform = __esm(() => {
  "use strict";

  __name(color32BitToUniform, "color32BitToUniform");
});
