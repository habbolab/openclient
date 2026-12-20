var ShaderStage;
var initShaderStage = __esm(() => {
  "use strict";

  ShaderStage = ((shaderStage) => {
    shaderStage[(shaderStage.VERTEX = 1)] = "VERTEX";
    shaderStage[(shaderStage.FRAGMENT = 2)] = "FRAGMENT";
    shaderStage[(shaderStage.COMPUTE = 4)] = "COMPUTE";
    return shaderStage;
  })(ShaderStage || {});
});
