function getUniformData(i, e) {
  let t = {};
  let programParameter = e.getProgramParameter(i, e.ACTIVE_UNIFORMS);
  for (let a = 0; a < programParameter; a++) {
    let activeUniform = e.getActiveUniform(i, a);
    let o = activeUniform.name.replace(/\[.*?\]$/, "");
    let d = !!activeUniform.name.match(/\[.*?\]$/);
    let c = mapType(e, activeUniform.type);
    t[o] = {
      name: o,
      index: a,
      type: c,
      size: activeUniform.size,
      isArray: d,
      value: defaultValue(c, activeUniform.size),
    };
  }
  return t;
}
var initGetUniformData = __esm(() => {
  "use strict";

  initBooleanArray();
  initMapType();
  __name(getUniformData, "getUniformData");
});
