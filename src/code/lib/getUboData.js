function getUboData(program, gl, bindingOffset = 0) {
  if (!gl.ACTIVE_UNIFORM_BLOCKS) return {};
  let uboData = {};
  let programParameter = gl.getProgramParameter(program, gl.ACTIVE_UNIFORM_BLOCKS);
  for (let i = 0; i < programParameter; i++) {
    let activeUniformBlockName = gl.getActiveUniformBlockName(program, i);
    let uniformBlockIndex = gl.getUniformBlockIndex(program, activeUniformBlockName);
    let activeUniformBlockParameter = gl.getActiveUniformBlockParameter(program, i, gl.UNIFORM_BLOCK_DATA_SIZE);
    uboData[activeUniformBlockName] = {
      name: activeUniformBlockName,
      index: uniformBlockIndex,
      binding: uniformBlockIndex + bindingOffset,
      size: activeUniformBlockParameter,
    };
  }
  return uboData;
}
var initGetUboData = __esm(() => {
  "use strict";

  __name(getUboData, "getUboData");
});
