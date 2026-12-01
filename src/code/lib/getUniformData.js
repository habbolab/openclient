function getUniformData(i, e) {
  let t = {};
  let r = e.getProgramParameter(i, e.ACTIVE_UNIFORMS);
  for (let a = 0; a < r; a++) {
    let s = e.getActiveUniform(i, a);
    let o = s.name.replace(/\[.*?\]$/, "");
    let d = !!s.name.match(/\[.*?\]$/);
    let c = mapType(e, s.type);
    t[o] = { name: o, index: a, type: c, size: s.size, isArray: d, value: defaultValue(c, s.size) };
  }
  return t;
}
var initGetUniformData = __esm(() => {
  "use strict";

  initBooleanArray();
  initMapType();
  __name(getUniformData, "getUniformData");
});
