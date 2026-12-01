var GpuMeshAdapter;
var initGpuMeshAdapter = __esm(() => {
  "use strict";

  initExtensions();
  initMatrix();
  initCompileHighShaderGpuProgram();
  initLocalUniformBit();
  initRoundPixelsBit();
  initTextureBit();
  initShader();
  initTexture();
  initWarn();
  GpuMeshAdapter = class {
    static {
      __name(this, "GpuMeshAdapter");
    }
    init() {
      let e = compileHighShaderGpuProgram({ name: "mesh", bits: [localUniformBit, textureBit, roundPixelsBit] });
      this._shader = new Shader({
        gpuProgram: e,
        resources: {
          uTexture: Texture.EMPTY._source,
          uSampler: Texture.EMPTY._source.style,
          textureUniforms: { uTextureMatrix: { type: "mat3x3<f32>", value: new Matrix() } },
        },
      });
    }
    execute(e, t) {
      let r = e.renderer;
      let a = t._shader;
      if (!a) {
        a = this._shader;
        a.groups[2] = r.texture.getTextureBindGroup(t.texture);
      } else if (!a.gpuProgram) {
        warn("Mesh shader has no gpuProgram", t.shader);
        return;
      }
      let s = a.gpuProgram;
      if (s.autoAssignGlobalUniforms) {
        a.groups[0] = r.globalUniforms.bindGroup;
      }
      if (s.autoAssignLocalUniforms) {
        let o = e.localUniforms;
        a.groups[1] = r.renderPipes.uniformBatch.getUniformBindGroup(o, true);
      }
      r.encoder.draw({ geometry: t._geometry, shader: a, state: t.state });
    }
    destroy() {
      this._shader.destroy();
      this._shader = null;
    }
  };
  GpuMeshAdapter.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "mesh" };
});
