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
      let t = new UniformGroupExport({
        uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
        uTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
        uRound: { value: 0, type: "f32" },
      });
      let r = e.limits.maxBatchableTextures;
      let a = compileHighShaderGlProgram({
        name: "graphics",
        bits: [colorBitGl, generateTextureBatchBitGl(r), localUniformBitGl, roundPixelsBitGl],
      });
      this.shader = new Shader({
        glProgram: a,
        resources: { localUniforms: t, batchSamplers: getBatchSamplersUniformGroup(r) },
      });
    }
    execute(e, t) {
      let r = t.context;
      let a = r.customShader || this.shader;
      let s = e.renderer;
      let o = s.graphicsContext;
      let { batcher: d, instructions: c } = o.getContextRenderData(r);
      a.groups[0] = s.globalUniforms.bindGroup;
      s.state.set(e.state);
      s.shader.bind(a);
      s.geometry.bind(d.geometry, a.glProgram);
      let f = c.instructions;
      for (let l = 0; l < c.instructionSize; l++) {
        let b = f[l];
        if (b.size) {
          for (let _ = 0; _ < b.textures.count; _++) s.texture.bind(b.textures.textures[_], _);
          s.texture.unbindIntegerTextures(b.textures.count);
          s.geometry.draw(b.topology, b.size, b.start);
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
