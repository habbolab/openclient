function getBatchSamplersUniformGroup(maxTextures) {
  let uniformGroup = batchSamplersUniformGroupCache[maxTextures];
  if (uniformGroup) return uniformGroup;
  let int32Array = new Int32Array(maxTextures);
  for (let index = 0; index < maxTextures; index++) int32Array[index] = index;
  uniformGroup = batchSamplersUniformGroupCache[maxTextures] = new UniformGroupExport(
    { uTextures: { value: int32Array, type: "i32", size: maxTextures } },
    { isStatic: true },
  );
  return uniformGroup;
}
var batchSamplersUniformGroupCache;
var initGetBatchSamplersUniformGroup = __esm(() => {
  "use strict";

  initUniformGroup();
  batchSamplersUniformGroupCache = {};
  __name(getBatchSamplersUniformGroup, "getBatchSamplersUniformGroup");
});
