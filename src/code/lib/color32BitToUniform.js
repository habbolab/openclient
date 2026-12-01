function color32BitToUniform(i, e, t) {
  let r = ((i >> 24) & 255) / 255;
  e[t++] = ((i & 255) / 255) * r;
  e[t++] = (((i >> 8) & 255) / 255) * r;
  e[t++] = (((i >> 16) & 255) / 255) * r;
  e[t++] = r;
}
var initColor32BitToUniform = __esm(() => {
  "use strict";

  __name(color32BitToUniform, "color32BitToUniform");
});
