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
      let gpuProgram = compileHighShaderGpuProgram({
        name: "mesh",
        bits: [localUniformBit, textureBit, roundPixelsBit],
      });
      this._shader = new Shader({
        gpuProgram,
        resources: {
          uTexture: Texture.EMPTY._source,
          uSampler: Texture.EMPTY._source.style,
          textureUniforms: { uTextureMatrix: { type: "mat3x3<f32>", value: new Matrix() } },
        },
      });
    }
    execute(meshPipe, mesh) {
      let renderer = meshPipe.renderer;
      let shader = mesh._shader;
      if (!shader) {
        shader = this._shader;
        shader.groups[2] = renderer.texture.getTextureBindGroup(mesh.texture);
      } else if (!shader.gpuProgram) {
        warn("Mesh shader has no gpuProgram", mesh.shader);
        return;
      }
      let gpuProgram = shader.gpuProgram;
      if (gpuProgram.autoAssignGlobalUniforms) {
        shader.groups[0] = renderer.globalUniforms.bindGroup;
      }
      if (gpuProgram.autoAssignLocalUniforms) {
        let localUniforms = meshPipe.localUniforms;
        shader.groups[1] = renderer.renderPipes.uniformBatch.getUniformBindGroup(localUniforms, true);
      }
      renderer.encoder.draw({ geometry: mesh._geometry, shader, state: mesh.state });
    }
    destroy() {
      this._shader.destroy();
      this._shader = null;
    }
  };
  GpuMeshAdapter.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "mesh" };
});
