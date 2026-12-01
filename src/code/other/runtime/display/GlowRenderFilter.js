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
  constructor(e, t) {
    let r = new BlurFilter(e.blurX, e.blurY, e.quality);
    let a = createGlowUniforms(e, false);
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
      resources: { glowUniforms: a, uSourceTexture: Texture.EMPTY.source },
      padding: Math.ceil(Math.max(0, r.blurX - 1, r.blurY - 1) / 2) * r.quality,
      resolution: 1,
      antialias: "off",
    });
    this._glowUniforms = a;
    this._owner = t;
    this._normalizationUniforms = createGlowUniforms(e, true);
    this._normalizationFilter = new FilterExport({
      glProgram: s,
      gpuProgram: o,
      resources: { glowUniforms: this._normalizationUniforms, uSourceTexture: Texture.EMPTY.source },
      blendMode: "none",
      resolution: 1,
      antialias: "off",
    });
    for (let d = 0; d < r.quality; d++) {
      if (r.blurX > 1) {
        this._blurPasses.push(new createBoxBlurFilter(r.blurX, true));
      }
      if (r.blurY > 1) {
        this._blurPasses.push(new createBoxBlurFilter(r.blurY, false));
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
        let f = TexturePool.getSameSizeTexture(t);
        let l = TexturePool.getSameSizeTexture(t);
        o.push(f, l);
        for (let b of this._blurPasses) {
          let _ = c === f ? l : f;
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
