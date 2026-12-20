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
      let t = compileHighShaderGlProgram({
        name: "batch",
        bits: [colorBitGl, generateTextureBatchBitGl(maxTextures), roundPixelsBitGl],
      });
      let r = compileHighShaderGpuProgram({
        name: "batch",
        bits: [colorBit, generateTextureBatchBit(maxTextures), roundPixelsBit],
      });
      super({ glProgram: t, gpuProgram: r, resources: { batchSamplers: getBatchSamplersUniformGroup(maxTextures) } });
      this.maxTextures = maxTextures;
    }
  };
});
