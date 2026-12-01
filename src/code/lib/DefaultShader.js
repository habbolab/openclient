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
    constructor(e) {
      let t = compileHighShaderGlProgram({
        name: "batch",
        bits: [colorBitGl, generateTextureBatchBitGl(e), roundPixelsBitGl],
      });
      let r = compileHighShaderGpuProgram({
        name: "batch",
        bits: [colorBit, generateTextureBatchBit(e), roundPixelsBit],
      });
      super({ glProgram: t, gpuProgram: r, resources: { batchSamplers: getBatchSamplersUniformGroup(e) } });
      this.maxTextures = e;
    }
  };
});
