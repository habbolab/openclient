var GpuGraphicsAdaptor;
var initGpuGraphicsAdaptor = __esm(() => {
  "use strict";

  initExtensions();
  initMatrix();
  initTextureBatchBindGroup();
  initCompileHighShaderGpuProgram();
  initColorBit();
  initGenerateTextureBatchBit();
  initLocalUniformBit();
  initRoundPixelsBit();
  initShader();
  initUniformGroup();
  GpuGraphicsAdaptor = class {
    static {
      __name(this, "GpuGraphicsAdaptor");
    }
    constructor() {
      this._maxTextures = 0;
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
    execute(graphicsPipe, graphics) {
      let context = graphics.context;
      let customShader = context.customShader || this.shader;
      let renderer = graphicsPipe.renderer;
      let graphicsContext = renderer.graphicsContext;
      let { batcher: contextRenderData, instructions: contextRenderData2 } =
        graphicsContext.getContextRenderData(context);
      let encoder = renderer.encoder;
      encoder.setGeometry(contextRenderData.geometry, customShader.gpuProgram);
      let bindGroup = renderer.globalUniforms.bindGroup;
      encoder.setBindGroup(0, bindGroup, customShader.gpuProgram);
      let uniformBindGroup = renderer.renderPipes.uniformBatch.getUniformBindGroup(
        customShader.resources.localUniforms,
        true,
      );
      encoder.setBindGroup(2, uniformBindGroup, customShader.gpuProgram);
      let instructions = contextRenderData2.instructions;
      let activeTopology = null;
      for (let i = 0; i < contextRenderData2.instructionSize; i++) {
        let instruction = instructions[i];
        if (instruction.topology !== activeTopology) {
          activeTopology = instruction.topology;
          encoder.setPipelineFromGeometryProgramAndState(
            contextRenderData.geometry,
            customShader.gpuProgram,
            graphicsPipe.state,
            instruction.topology,
            customShader._overrides,
          );
        }
        customShader.groups[1] = instruction.bindGroup;
        if (!instruction.gpuBindGroup) {
          let textures = instruction.textures;
          instruction.bindGroup = getTextureBatchBindGroup(textures.textures, textures.count, this._maxTextures);
          instruction.gpuBindGroup = renderer.bindGroup.getBindGroup(instruction.bindGroup, customShader.gpuProgram, 1);
        }
        encoder.setBindGroup(1, instruction.bindGroup, customShader.gpuProgram);
        encoder.renderPassEncoder.drawIndexed(instruction.size, 1, instruction.start);
      }
    }
    destroy() {
      this.shader.destroy();
      this.shader = null;
    }
  };
  GpuGraphicsAdaptor.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "graphics" };
});
