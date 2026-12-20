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
      let e = compileHighShaderGlProgram({ name: "mesh", bits: [localUniformBitGl, textureBitGl, roundPixelsBitGl] });
      this._shader = new Shader({
        glProgram: e,
        resources: {
          uTexture: Texture.EMPTY.source,
          textureUniforms: { uTextureMatrix: { type: "mat3x3<f32>", value: new Matrix() } },
        },
      });
    }
    execute(e, t) {
      let renderer = e.renderer;
      let a = t._shader;
      if (a) {
        if (!a.glProgram) {
          warn("Mesh shader has no glProgram", t.shader);
          return;
        }
      } else {
        a = this._shader;
        let texture = t.texture;
        let source = texture.source;
        a.resources.uTexture = source;
        a.resources.uSampler = source.style;
        a.resources.textureUniforms.uniforms.uTextureMatrix = texture.textureMatrix.mapCoord;
      }
      a.groups[100] = renderer.globalUniforms.bindGroup;
      a.groups[101] = e.localUniformsBindGroup;
      renderer.encoder.draw({ geometry: t._geometry, shader: a, state: t.state });
    }
    destroy() {
      this._shader.destroy(true);
      this._shader = null;
    }
  };
  GlMeshAdaptor.extension = { type: [ExtensionType.WebGLPipesAdaptor], name: "mesh" };
});
