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
    execute(e, t) {
      let context = t.context;
      let customShader = context.customShader || this.shader;
      let renderer = e.renderer;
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
      let u = null;
      for (let i = 0; i < contextRenderData2.instructionSize; i++) {
        let m = instructions[i];
        if (m.topology !== u) {
          u = m.topology;
          encoder.setPipelineFromGeometryProgramAndState(
            contextRenderData.geometry,
            customShader.gpuProgram,
            e.state,
            m.topology,
            customShader._overrides,
          );
        }
        customShader.groups[1] = m.bindGroup;
        if (!m.gpuBindGroup) {
          let textures = m.textures;
          m.bindGroup = getTextureBatchBindGroup(textures.textures, textures.count, this._maxTextures);
          m.gpuBindGroup = renderer.bindGroup.getBindGroup(m.bindGroup, customShader.gpuProgram, 1);
        }
        encoder.setBindGroup(1, m.bindGroup, customShader.gpuProgram);
        encoder.renderPassEncoder.drawIndexed(m.size, 1, m.start);
      }
    }
    destroy() {
      this.shader.destroy();
      this.shader = null;
    }
  };
  GpuGraphicsAdaptor.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "graphics" };
});
