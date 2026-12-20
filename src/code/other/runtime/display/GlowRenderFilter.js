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
  constructor(e, owner) {
    let blurFilter = new BlurFilter(e.blurX, e.blurY, e.quality);
    let glowUniforms = createGlowUniforms(e, false);
    let s = GlProgramExport.from({
      vertex: filterVertexSource,
      fragment: glowFragmentSource,
      name: "habbo-flash-glow",
      preferredFragmentPrecision: "highp",
    });
    let o = GpuProgram.from({
      vertex: { source: glowWgslSource, entryPoint: "mainVertex" },
      fragment: { source: glowWgslSource, entryPoint: "mainFragment" },
    });
    super({
      glProgram: s,
      gpuProgram: o,
      resources: { glowUniforms, uSourceTexture: Texture.EMPTY.source },
      padding: Math.ceil(Math.max(0, blurFilter.blurX - 1, blurFilter.blurY - 1) / 2) * blurFilter.quality,
      resolution: 1,
      antialias: "off",
    });
    this._glowUniforms = glowUniforms;
    this._owner = owner;
    this._normalizationUniforms = createGlowUniforms(e, true);
    this._normalizationFilter = new FilterExport({
      glProgram: s,
      gpuProgram: o,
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
    for (let d of this._blurPasses) d.blendMode = "none";
  }
  habboUpdateDisplayAlpha(e) {
    this._displayAlpha = Math.max(0, Math.min(1, e));
  }
  apply(e, t, r, a) {
    let s = Math.max(0, Math.min(1, this._owner?.getGlobalAlpha() ?? this._displayAlpha));
    this._glowUniforms.uniforms.uGlow[3] = s;
    let o = [];
    try {
      let d = t;
      if (s !== 1) {
        d = TexturePool.getSameSizeTexture(t);
        o.push(d);
        this._normalizationUniforms.uniforms.uGlow[3] = s;
        this._normalizationFilter.apply(e, t, d, true);
      }
      let c = d;
      if (this._blurPasses.length > 0) {
        let sameSizeTexture = TexturePool.getSameSizeTexture(t);
        let sameSizeTexture2 = TexturePool.getSameSizeTexture(t);
        o.push(sameSizeTexture, sameSizeTexture2);
        for (let b of this._blurPasses) {
          let _ = c === sameSizeTexture ? sameSizeTexture2 : sameSizeTexture;
          b.apply(e, c, _, true);
          c = _;
        }
      }
      this.resources.uSourceTexture = d.source;
      e.applyFilter(this, c, r, a);
    } finally {
      this.resources.uSourceTexture = Texture.EMPTY.source;
      for (let d of o) TexturePool.returnTexture(d);
    }
  }
  destroy(e = false) {
    if (!this._destroyed) {
      this._normalizationFilter.destroy();
      this._normalizationUniforms.buffer?.destroy();
      this._glowUniforms.buffer?.destroy();
      for (let t of this._blurPasses) t.destroy();
      this._blurPasses.length = 0;
      super.destroy(e);
    }
  }
};
