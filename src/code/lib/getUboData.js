function getUboData(i, e) {
  if (!e.ACTIVE_UNIFORM_BLOCKS) return {};
  let t = {};
  let programParameter = e.getProgramParameter(i, e.ACTIVE_UNIFORM_BLOCKS);
  for (let a = 0; a < programParameter; a++) {
    let activeUniformBlockName = e.getActiveUniformBlockName(i, a);
    let uniformBlockIndex = e.getUniformBlockIndex(i, activeUniformBlockName);
    let activeUniformBlockParameter = e.getActiveUniformBlockParameter(i, a, e.UNIFORM_BLOCK_DATA_SIZE);
    t[activeUniformBlockName] = {
      name: activeUniformBlockName,
      index: uniformBlockIndex,
      size: activeUniformBlockParameter,
    };
  }
  return t;
}
var initGetUboData = __esm(() => {
  "use strict";

  __name(getUboData, "getUboData");
});
