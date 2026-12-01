var ShaderStage;
var initShaderStage = __esm(() => {
  "use strict";

  ShaderStage = ((i) => {
    i[(i.VERTEX = 1)] = "VERTEX";
    i[(i.FRAGMENT = 2)] = "FRAGMENT";
    i[(i.COMPUTE = 4)] = "COMPUTE";
    return i;
  })(ShaderStage || {});
});
