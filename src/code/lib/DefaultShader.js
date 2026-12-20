var DefaultShader;
var initDefaultShader = __esm(() => {
  "use strict";

  initCompileHighShaderGpuProgram();
  initColorBit();
  initGenerateTextureBatchBit();
  initRoundPixelsBit();
  initGetBatchSamplersUniformGroup();
  initShader();
  DefaultShader = class extends Shader {
    static {
      __name(this, "DefaultShader");
    }
    constructor(maxTextures) {
      let glProgram = compileHighShaderGlProgram({
        name: "batch",
        bits: [colorBitGl, generateTextureBatchBitGl(maxTextures), roundPixelsBitGl],
      });
      let gpuProgram = compileHighShaderGpuProgram({
        name: "batch",
        bits: [colorBit, generateTextureBatchBit(maxTextures), roundPixelsBit],
      });
      super({ glProgram, gpuProgram, resources: { batchSamplers: getBatchSamplersUniformGroup(maxTextures) } });
      this.maxTextures = maxTextures;
    }
  };
});
