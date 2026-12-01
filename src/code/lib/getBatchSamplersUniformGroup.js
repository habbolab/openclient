function getBatchSamplersUniformGroup(i) {
  let e = batchSamplersUniformGroupCache[i];
  if (e) return e;
  let t = new Int32Array(i);
  for (let r = 0; r < i; r++) t[r] = r;
  e = batchSamplersUniformGroupCache[i] = new UniformGroupExport(
    { uTextures: { value: t, type: "i32", size: i } },
    { isStatic: true },
  );
  return e;
}
var batchSamplersUniformGroupCache;
var initGetBatchSamplersUniformGroup = __esm(() => {
  "use strict";

  initUniformGroup();
  batchSamplersUniformGroupCache = {};
  __name(getBatchSamplersUniformGroup, "getBatchSamplersUniformGroup");
});
