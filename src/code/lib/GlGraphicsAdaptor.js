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
    execute(graphicsPipe, graphics) {
      let context = graphics.context;
      let customShader = context.customShader || this.shader;
      let renderer = graphicsPipe.renderer;
      let graphicsContext = renderer.graphicsContext;
      let { batcher: contextRenderData, instructions: contextRenderData2 } =
        graphicsContext.getContextRenderData(context);
      customShader.groups[0] = renderer.globalUniforms.bindGroup;
      renderer.state.set(graphicsPipe.state);
      renderer.shader.bind(customShader);
      renderer.geometry.bind(contextRenderData.geometry, customShader.glProgram);
      let instructions = contextRenderData2.instructions;
      for (let i = 0; i < contextRenderData2.instructionSize; i++) {
        let instruction = instructions[i];
        if (instruction.size) {
          for (let j = 0; j < instruction.textures.count; j++)
            renderer.texture.bind(instruction.textures.textures[j], j);
          renderer.texture.unbindIntegerTextures(instruction.textures.count);
          renderer.geometry.draw(instruction.topology, instruction.size, instruction.start);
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
