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
    constructor(options) {
      let { sprite, ...filterOptions } = options;
      let textureMatrix = new TextureMatrix(sprite.texture);
      let uniformGroupExport = new UniformGroupExport({
        uFilterMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
        uMaskClamp: { value: textureMatrix.uClampFrame, type: "vec4<f32>" },
        uAlpha: { value: 1, type: "f32" },
        uInverse: { value: options.inverse ? 1 : 0, type: "f32" },
        uChannel: { value: options.channel === "alpha" ? 1 : 0, type: "f32" },
      });
      let gpuProgram = GpuProgram.from({
        vertex: { source: maskFilterWgsl, entryPoint: "mainVertex" },
        fragment: { source: maskFilterWgsl, entryPoint: "mainFragment" },
      });
      let glProgram = GlProgramExport.from({ vertex: maskVertex, fragment: maskFrag, name: "mask-filter" });
      super({
        ...filterOptions,
        gpuProgram,
        glProgram,
        clipToViewport: false,
        resources: { filterUniforms: uniformGroupExport, uMaskTexture: sprite.texture.source },
      });
      this.sprite = sprite;
      this._textureMatrix = textureMatrix;
    }
    setSprite(sprite) {
      this.sprite = sprite;
      let texture = this._getSafeTexture();
      this._textureMatrix.texture = texture;
      this.resources.uMaskTexture = texture.source;
    }
    set inverse(inverse) {
      this.resources.filterUniforms.uniforms.uInverse = inverse ? 1 : 0;
    }
    get inverse() {
      return this.resources.filterUniforms.uniforms.uInverse === 1;
    }
    set channel(channel) {
      this.resources.filterUniforms.uniforms.uChannel = channel === "alpha" ? 1 : 0;
    }
    get channel() {
      return this.resources.filterUniforms.uniforms.uChannel === 1 ? "alpha" : "red";
    }
    apply(filterManager, input, output, clearMode) {
      let texture = this._getSafeTexture();
      this._textureMatrix.texture = texture;
      filterManager
        .calculateSpriteMatrix(this.resources.filterUniforms.uniforms.uFilterMatrix, this.sprite)
        .prepend(this._textureMatrix.mapCoord);
      this.resources.uMaskTexture = texture.source;
      filterManager.applyFilter(this, input, output, clearMode);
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
    destroy(destroyOptions = false) {
      this._textureMatrix.destroy();
      super.destroy(destroyOptions);
    }
  };
});
