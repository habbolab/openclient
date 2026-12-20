function getBatchSamplersUniformGroup(i) {
  let e = batchSamplersUniformGroupCache[i];
  if (e) return e;
  let int32Array = new Int32Array(i);
  for (let r = 0; r < i; r++) int32Array[r] = r;
  e = batchSamplersUniformGroupCache[i] = new UniformGroupExport(
    { uTextures: { value: int32Array, type: "i32", size: i } },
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
