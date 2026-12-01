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
      let t = new UniformGroupExport({
        uTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
        uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
        uRound: { value: 0, type: "f32" },
      });
      this._maxTextures = e.limits.maxBatchableTextures;
      let r = compileHighShaderGpuProgram({
        name: "graphics",
        bits: [colorBit, generateTextureBatchBit(this._maxTextures), localUniformBitGroup2, roundPixelsBit],
      });
      this.shader = new Shader({ gpuProgram: r, resources: { localUniforms: t } });
    }
    execute(e, t) {
      let r = t.context;
      let a = r.customShader || this.shader;
      let s = e.renderer;
      let o = s.graphicsContext;
      let { batcher: d, instructions: c } = o.getContextRenderData(r);
      let f = s.encoder;
      f.setGeometry(d.geometry, a.gpuProgram);
      let l = s.globalUniforms.bindGroup;
      f.setBindGroup(0, l, a.gpuProgram);
      let b = s.renderPipes.uniformBatch.getUniformBindGroup(a.resources.localUniforms, true);
      f.setBindGroup(2, b, a.gpuProgram);
      let _ = c.instructions;
      let u = null;
      for (let p = 0; p < c.instructionSize; p++) {
        let m = _[p];
        if (m.topology !== u) {
          u = m.topology;
          f.setPipelineFromGeometryProgramAndState(d.geometry, a.gpuProgram, e.state, m.topology, a._overrides);
        }
        a.groups[1] = m.bindGroup;
        if (!m.gpuBindGroup) {
          let v = m.textures;
          m.bindGroup = getTextureBatchBindGroup(v.textures, v.count, this._maxTextures);
          m.gpuBindGroup = s.bindGroup.getBindGroup(m.bindGroup, a.gpuProgram, 1);
        }
        f.setBindGroup(1, m.bindGroup, a.gpuProgram);
        f.renderPassEncoder.drawIndexed(m.size, 1, m.start);
      }
    }
    destroy() {
      this.shader.destroy();
      this.shader = null;
    }
  };
  GpuGraphicsAdaptor.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "graphics" };
});
