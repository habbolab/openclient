var MaskFilter;
var initMaskFilter = __esm(() => {
  "use strict";

  initMatrix();
  initGlProgram();
  initGpuProgram();
  initUniformGroup();
  initTexture();
  initTextureMatrix();
  initWarn();
  initFilter();
  initMaskFrag();
  initMaskVertex();
  initMaskFilterWgsl();
  MaskFilter = class extends FilterExport {
    static {
      __name(this, "MaskFilter");
    }
    constructor(e) {
      let { sprite: t, ...r } = e;
      let textureMatrix = new TextureMatrix(t.texture);
      let uniformGroupExport = new UniformGroupExport({
        uFilterMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
        uMaskClamp: { value: textureMatrix.uClampFrame, type: "vec4<f32>" },
        uAlpha: { value: 1, type: "f32" },
        uInverse: { value: e.inverse ? 1 : 0, type: "f32" },
        uChannel: { value: e.channel === "alpha" ? 1 : 0, type: "f32" },
      });
      let o = GpuProgram.from({
        vertex: { source: maskFilterWgsl, entryPoint: "mainVertex" },
        fragment: { source: maskFilterWgsl, entryPoint: "mainFragment" },
      });
      let d = GlProgramExport.from({ vertex: maskVertex, fragment: maskFrag, name: "mask-filter" });
      super({
        ...r,
        gpuProgram: o,
        glProgram: d,
        clipToViewport: false,
        resources: { filterUniforms: uniformGroupExport, uMaskTexture: t.texture.source },
      });
      this.sprite = t;
      this._textureMatrix = textureMatrix;
    }
    setSprite(sprite) {
      this.sprite = sprite;
      let t = this._getSafeTexture();
      this._textureMatrix.texture = t;
      this.resources.uMaskTexture = t.source;
    }
    set inverse(e) {
      this.resources.filterUniforms.uniforms.uInverse = e ? 1 : 0;
    }
    get inverse() {
      return this.resources.filterUniforms.uniforms.uInverse === 1;
    }
    set channel(e) {
      this.resources.filterUniforms.uniforms.uChannel = e === "alpha" ? 1 : 0;
    }
    get channel() {
      return this.resources.filterUniforms.uniforms.uChannel === 1 ? "alpha" : "red";
    }
    apply(e, t, r, a) {
      let s = this._getSafeTexture();
      this._textureMatrix.texture = s;
      e.calculateSpriteMatrix(this.resources.filterUniforms.uniforms.uFilterMatrix, this.sprite).prepend(
        this._textureMatrix.mapCoord,
      );
      this.resources.uMaskTexture = s.source;
      e.applyFilter(this, t, r, a);
    }
    _getSafeTexture() {
      let texture = this.sprite.texture;
      return texture.destroyed || !texture.source || texture.source.destroyed
        ? (warn(
            "[MaskFilter] The mask texture was destroyed while the mask is still in use. Remove the mask before destroying its texture.",
          ),
          Texture.EMPTY)
        : texture;
    }
    destroy(e = false) {
      this._textureMatrix.destroy();
      super.destroy(e);
    }
  };
});
