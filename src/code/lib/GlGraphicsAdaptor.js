var GlGraphicsAdaptor;
var initGlGraphicsAdaptor = __esm(() => {
  "use strict";

  initExtensions();
  initMatrix();
  initCompileHighShaderGpuProgram();
  initColorBit();
  initGenerateTextureBatchBit();
  initLocalUniformBit();
  initRoundPixelsBit();
  initGetBatchSamplersUniformGroup();
  initShader();
  initUniformGroup();
  InitAbstractGlGraphicsAdaptor();
  GlGraphicsAdaptor = class extends AbstractGlGraphicsAdaptor {
    static {
      __name(this, "GlGraphicsAdaptor");
    }
    contextChange(renderer) {
      let uniformGroupExport = new UniformGroupExport({
        uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
        uTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
        uRound: { value: 0, type: "f32" },
      });
      let maxBatchableTextures = renderer.limits.maxBatchableTextures;
      let glProgram = compileHighShaderGlProgram({
        name: "graphics",
        bits: [colorBitGl, generateTextureBatchBitGl(maxBatchableTextures), localUniformBitGl, roundPixelsBitGl],
      });
      this.shader = new Shader({
        glProgram,
        resources: {
          localUniforms: uniformGroupExport,
          batchSamplers: getBatchSamplersUniformGroup(maxBatchableTextures),
        },
      });
    }
    _getRenderData(graphics, renderer) {
      return graphics.graphicsContext.getContextRenderData(renderer);
    }
  };
  GlGraphicsAdaptor.extension = { type: [ExtensionType.WebGLPipesAdaptor], name: "graphics" };
});
