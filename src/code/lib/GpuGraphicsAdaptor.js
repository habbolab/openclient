var GpuGraphicsAdaptor;
var initGpuGraphicsAdaptor = __esm(() => {
  "use strict";

  initExtensions();
  initMatrix();
  initCompileHighShaderGpuProgram();
  initColorBit();
  initGenerateTextureBatchBit();
  initLocalUniformBit();
  initRoundPixelsBit();
  initShader();
  initUniformGroup();
  __Xrt();
  GpuGraphicsAdaptor = class extends AbstractGpuGraphicsAdaptor {
    static {
      __name(this, "GpuGraphicsAdaptor");
    }
    contextChange(e) {
      let uniformGroupExport = new UniformGroupExport({
        uTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
        uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
        uRound: { value: 0, type: "f32" },
      });
      this._maxTextures = e.limits.maxBatchableTextures;
      let r = compileHighShaderGpuProgram({
        name: "graphics",
        bits: [colorBit, generateTextureBatchBit(this._maxTextures), localUniformBitGroup2, roundPixelsBit],
      });
      this.shader = new Shader({ gpuProgram: r, resources: { localUniforms: uniformGroupExport } });
    }
    _getRenderData(e, t) {
      return e.graphicsContext.getContextRenderData(t);
    }
  };
  GpuGraphicsAdaptor.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "graphics" };
});
