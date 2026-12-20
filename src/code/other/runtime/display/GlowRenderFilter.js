var GlowRenderFilter = class extends FilterExport {
  static {
    __name(this, "GlowRenderFilter");
  }
  _glowUniforms;
  _normalizationUniforms;
  _normalizationFilter;
  _blurPasses = [];
  _owner;
  _displayAlpha = 1;
  constructor(glowParams, owner) {
    let blurFilter = new BlurFilter(glowParams.blurX, glowParams.blurY, glowParams.quality);
    let glowUniforms = createGlowUniforms(glowParams, false);
    let glProgram = GlProgramExport.from({
      vertex: filterVertexSource,
      fragment: glowFragmentSource,
      name: "habbo-flash-glow",
      preferredFragmentPrecision: "highp",
    });
    let gpuProgram = GpuProgram.from({
      vertex: { source: glowWgslSource, entryPoint: "mainVertex" },
      fragment: { source: glowWgslSource, entryPoint: "mainFragment" },
    });
    super({
      glProgram,
      gpuProgram,
      resources: { glowUniforms, uSourceTexture: Texture.EMPTY.source },
      padding: Math.ceil(Math.max(0, blurFilter.blurX - 1, blurFilter.blurY - 1) / 2) * blurFilter.quality,
      resolution: 1,
      antialias: "off",
    });
    this._glowUniforms = glowUniforms;
    this._owner = owner;
    this._normalizationUniforms = createGlowUniforms(glowParams, true);
    this._normalizationFilter = new FilterExport({
      glProgram,
      gpuProgram,
      resources: { glowUniforms: this._normalizationUniforms, uSourceTexture: Texture.EMPTY.source },
      blendMode: "none",
      resolution: 1,
      antialias: "off",
    });
    for (let i = 0; i < blurFilter.quality; i++) {
      if (blurFilter.blurX > 1) {
        this._blurPasses.push(new createBoxBlurFilter(blurFilter.blurX, true));
      }
      if (blurFilter.blurY > 1) {
        this._blurPasses.push(new createBoxBlurFilter(blurFilter.blurY, false));
      }
    }
    for (let blurPass of this._blurPasses) blurPass.blendMode = "none";
  }
  habboUpdateDisplayAlpha(alpha) {
    this._displayAlpha = Math.max(0, Math.min(1, alpha));
  }
  apply(filterManager, input, output, clearMode) {
    let globalAlpha = Math.max(0, Math.min(1, this._owner?.getGlobalAlpha() ?? this._displayAlpha));
    this._glowUniforms.uniforms.uGlow[3] = globalAlpha;
    let pooledTextures = [];
    try {
      let glowSourceTexture = input;
      if (globalAlpha !== 1) {
        glowSourceTexture = TexturePool.getSameSizeTexture(input);
        pooledTextures.push(glowSourceTexture);
        this._normalizationUniforms.uniforms.uGlow[3] = globalAlpha;
        this._normalizationFilter.apply(filterManager, input, glowSourceTexture, true);
      }
      let blurredTexture = glowSourceTexture;
      if (this._blurPasses.length > 0) {
        let firstBlurTexture = TexturePool.getSameSizeTexture(input);
        let secondBlurTexture = TexturePool.getSameSizeTexture(input);
        pooledTextures.push(firstBlurTexture, secondBlurTexture);
        for (let blurPass of this._blurPasses) {
          let targetTexture = blurredTexture === firstBlurTexture ? secondBlurTexture : firstBlurTexture;
          blurPass.apply(filterManager, blurredTexture, targetTexture, true);
          blurredTexture = targetTexture;
        }
      }
      this.resources.uSourceTexture = glowSourceTexture.source;
      filterManager.applyFilter(this, blurredTexture, output, clearMode);
    } finally {
      this.resources.uSourceTexture = Texture.EMPTY.source;
      for (let pooledTexture of pooledTextures) TexturePool.returnTexture(pooledTexture);
    }
  }
  destroy(destroyOptions = false) {
    if (!this._destroyed) {
      this._normalizationFilter.destroy();
      this._normalizationUniforms.buffer?.destroy();
      this._glowUniforms.buffer?.destroy();
      for (let blurPass of this._blurPasses) blurPass.destroy();
      this._blurPasses.length = 0;
      super.destroy(destroyOptions);
    }
  }
};
