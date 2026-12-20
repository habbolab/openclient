var GlMeshAdaptor;
var initGlMeshAdaptor = __esm(() => {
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
  GlMeshAdaptor = class {
    static {
      __name(this, "GlMeshAdaptor");
    }
    init() {
      let glProgram = compileHighShaderGlProgram({
        name: "mesh",
        bits: [localUniformBitGl, textureBitGl, roundPixelsBitGl],
      });
      this._shader = new Shader({
        glProgram,
        resources: {
          uTexture: Texture.EMPTY.source,
          textureUniforms: { uTextureMatrix: { type: "mat3x3<f32>", value: new Matrix() } },
        },
      });
    }
    execute(meshPipe, mesh) {
      let renderer = meshPipe.renderer;
      let shader = mesh._shader;
      if (shader) {
        if (!shader.glProgram) {
          warn("Mesh shader has no glProgram", mesh.shader);
          return;
        }
      } else {
        shader = this._shader;
        let texture = mesh.texture;
        let source = texture.source;
        shader.resources.uTexture = source;
        shader.resources.uSampler = source.style;
        shader.resources.textureUniforms.uniforms.uTextureMatrix = texture.textureMatrix.mapCoord;
      }
      shader.groups[100] = renderer.globalUniforms.bindGroup;
      shader.groups[101] = meshPipe.localUniformsBindGroup;
      renderer.encoder.draw({ geometry: mesh._geometry, shader, state: mesh.state });
    }
    destroy() {
      this._shader.destroy(true);
      this._shader = null;
    }
  };
  GlMeshAdaptor.extension = { type: [ExtensionType.WebGLPipesAdaptor], name: "mesh" };
});
