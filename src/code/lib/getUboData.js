function getUboData(i, e) {
  if (!e.ACTIVE_UNIFORM_BLOCKS) return {};
  let t = {};
  let r = e.getProgramParameter(i, e.ACTIVE_UNIFORM_BLOCKS);
  for (let a = 0; a < r; a++) {
    let s = e.getActiveUniformBlockName(i, a);
    let o = e.getUniformBlockIndex(i, s);
    let d = e.getActiveUniformBlockParameter(i, a, e.UNIFORM_BLOCK_DATA_SIZE);
    t[s] = { name: s, index: o, size: d };
  }
  return t;
}
var initGetUboData = __esm(() => {
  "use strict";

  __name(getUboData, "getUboData");
});
