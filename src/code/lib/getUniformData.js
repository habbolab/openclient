function getUniformData(program, gl) {
  let uniformData = {};
  let programParameter = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let uniformIndex = 0; uniformIndex < programParameter; uniformIndex++) {
    let activeUniform = gl.getActiveUniform(program, uniformIndex);
    let uniformName = activeUniform.name.replace(/\[.*?\]$/, "");
    let isArray = !!activeUniform.name.match(/\[.*?\]$/);
    let uniformType = mapType(gl, activeUniform.type);
    uniformData[uniformName] = {
      name: uniformName,
      index: uniformIndex,
      type: uniformType,
      size: activeUniform.size,
      isArray,
      value: defaultValue(uniformType, activeUniform.size),
    };
  }
  return uniformData;
}
var initGetUniformData = __esm(() => {
  "use strict";

  initBooleanArray();
  initMapType();
  __name(getUniformData, "getUniformData");
});
