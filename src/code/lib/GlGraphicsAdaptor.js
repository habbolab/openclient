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
  GlGraphicsAdaptor = class {
    static {
      __name(this, "GlGraphicsAdaptor");
    }
    contextChange(e) {
      let uniformGroupExport = new UniformGroupExport({
        uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
        uTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
        uRound: { value: 0, type: "f32" },
      });
      let maxBatchableTextures = e.limits.maxBatchableTextures;
      let a = compileHighShaderGlProgram({
        name: "graphics",
        bits: [colorBitGl, generateTextureBatchBitGl(maxBatchableTextures), localUniformBitGl, roundPixelsBitGl],
      });
      this.shader = new Shader({
        glProgram: a,
        resources: {
          localUniforms: uniformGroupExport,
          batchSamplers: getBatchSamplersUniformGroup(maxBatchableTextures),
        },
      });
    }
    execute(e, t) {
      let context = t.context;
      let customShader = context.customShader || this.shader;
      let renderer = e.renderer;
      let graphicsContext = renderer.graphicsContext;
      let { batcher: contextRenderData, instructions: contextRenderData2 } =
        graphicsContext.getContextRenderData(context);
      customShader.groups[0] = renderer.globalUniforms.bindGroup;
      renderer.state.set(e.state);
      renderer.shader.bind(customShader);
      renderer.geometry.bind(contextRenderData.geometry, customShader.glProgram);
      let instructions = contextRenderData2.instructions;
      for (let i = 0; i < contextRenderData2.instructionSize; i++) {
        let b = instructions[i];
        if (b.size) {
          for (let j = 0; j < b.textures.count; j++) renderer.texture.bind(b.textures.textures[j], j);
          renderer.texture.unbindIntegerTextures(b.textures.count);
          renderer.geometry.draw(b.topology, b.size, b.start);
        }
      }
    }
    destroy() {
      this.shader.destroy(true);
      this.shader = null;
    }
  };
  GlGraphicsAdaptor.extension = { type: [ExtensionType.WebGLPipesAdaptor], name: "graphics" };
});
