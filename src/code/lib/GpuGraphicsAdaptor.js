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
  initAbstractGpuGraphicsAdaptor();
  GpuGraphicsAdaptor = class extends AbstractGpuGraphicsAdaptor {
    static {
      __name(this, "GpuGraphicsAdaptor");
    }
    contextChange(renderer) {
      let uniformGroupExport = new UniformGroupExport({
        uTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
        uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
        uRound: { value: 0, type: "f32" },
      });
      this._maxTextures = renderer.limits.maxBatchableTextures;
      let gpuProgram = compileHighShaderGpuProgram({
        name: "graphics",
        bits: [colorBit, generateTextureBatchBit(this._maxTextures), localUniformBitGroup2, roundPixelsBit],
      });
      this.shader = new Shader({ gpuProgram, resources: { localUniforms: uniformGroupExport } });
    }
    _getRenderData(graphics, renderData) {
      return graphics.graphicsContext.getContextRenderData(renderData);
    }
  };
  GpuGraphicsAdaptor.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "graphics" };
});
