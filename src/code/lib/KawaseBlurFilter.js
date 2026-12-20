var kawaseDefineProperty = Object.defineProperty;
var kawaseDefNormalProp = __name(
  (i, e, t) =>
    e in i
      ? kawaseDefineProperty(i, e, { enumerable: true, configurable: true, writable: true, value: t })
      : (i[e] = t),
  "__defNormalProp",
);
var kawasePublicField = __name((i, e, t) => {
  kawaseDefNormalProp(i, typeof e != "symbol" ? e + "" : e, t);
  return t;
}, "__publicField");
var KawaseBlurFilter = class KawaseBlurFilter extends FilterExport {
  static {
    __name(this, "_KawaseBlurFilter");
  }
  constructor(...e) {
    let t = e[0] ?? {};
    if (typeof t == "number" || Array.isArray(t)) {
      deprecation(
        "6.0.0",
        "KawaseBlurFilter constructor params are now options object. See params: { strength, quality, clamp, pixelSize }",
      );
      t = { strength: t };
      if (e[1] !== void 0) {
        t.quality = e[1];
      }
      if (e[2] !== void 0) {
        t.clamp = e[2];
      }
    }
    t = { ...KawaseBlurFilter.DEFAULT_OPTIONS, ...t };
    let r = GpuProgram.from({
      vertex: { source: wgslVertex, entryPoint: "mainVertex" },
      fragment: { source: t?.clamp ? kawaseBlurClampWgsl : kawaseBlurWgsl, entryPoint: "mainFragment" },
    });
    let a = GlProgramExport.from({
      vertex: defaultFilterVert,
      fragment: t?.clamp ? kawaseBlurClampFrag : kawaseBlurFrag,
      name: "kawase-blur-filter",
    });
    super({
      gpuProgram: r,
      glProgram: a,
      resources: { kawaseBlurUniforms: { uOffset: { value: new Float32Array(2), type: "vec2<f32>" } } },
    });
    kawasePublicField(this, "uniforms");
    kawasePublicField(this, "_pixelSize", { x: 0, y: 0 });
    kawasePublicField(this, "_clamp");
    kawasePublicField(this, "_kernels", []);
    kawasePublicField(this, "_blur");
    kawasePublicField(this, "_quality");
    this.uniforms = this.resources.kawaseBlurUniforms.uniforms;
    this.pixelSize = t.pixelSize ?? { x: 1, y: 1 };
    if (Array.isArray(t.strength)) {
      this.kernels = t.strength;
    } else {
      if (typeof t.strength == "number") {
        this._blur = t.strength;
        this.quality = t.quality ?? 3;
      }
    }
    this._clamp = !!t.clamp;
  }
  apply(e, t, r, a) {
    let s = this.pixelSizeX / t.source.width;
    let o = this.pixelSizeY / t.source.height;
    let d;
    if (this._quality === 1 || this._blur === 0) {
      d = this._kernels[0] + 0.5;
      this.uniforms.uOffset[0] = d * s;
      this.uniforms.uOffset[1] = d * o;
      e.applyFilter(this, t, r, a);
    } else {
      let sameSizeTexture = TexturePool.getSameSizeTexture(t);
      let f = t;
      let l = sameSizeTexture;
      let b;
      let _ = this._quality - 1;
      for (let i = 0; i < _; i++) {
        d = this._kernels[i] + 0.5;
        this.uniforms.uOffset[0] = d * s;
        this.uniforms.uOffset[1] = d * o;
        e.applyFilter(this, f, l, true);
        b = f;
        f = l;
        l = b;
      }
      d = this._kernels[_] + 0.5;
      this.uniforms.uOffset[0] = d * s;
      this.uniforms.uOffset[1] = d * o;
      e.applyFilter(this, f, r, a);
      TexturePool.returnTexture(sameSizeTexture);
    }
  }
  get strength() {
    return this._blur;
  }
  set strength(blur) {
    this._blur = blur;
    this._generateKernels();
  }
  get quality() {
    return this._quality;
  }
  set quality(e) {
    this._quality = Math.max(1, Math.round(e));
    this._generateKernels();
  }
  get kernels() {
    return this._kernels;
  }
  set kernels(kernels) {
    if (Array.isArray(kernels) && kernels.length > 0) {
      this._kernels = kernels;
      this._quality = kernels.length;
      this._blur = Math.max(...kernels);
    } else {
      this._kernels = [0];
      this._quality = 1;
    }
  }
  get pixelSize() {
    return this._pixelSize;
  }
  set pixelSize(e) {
    if (typeof e == "number") {
      this.pixelSizeX = this.pixelSizeY = e;
      return;
    }
    if (Array.isArray(e)) {
      this.pixelSizeX = e[0];
      this.pixelSizeY = e[1];
      return;
    }
    this._pixelSize = e;
  }
  get pixelSizeX() {
    return this.pixelSize.x;
  }
  set pixelSizeX(e) {
    this.pixelSize.x = e;
  }
  get pixelSizeY() {
    return this.pixelSize.y;
  }
  set pixelSizeY(e) {
    this.pixelSize.y = e;
  }
  get clamp() {
    return this._clamp;
  }
  _updatePadding() {
    this.padding = Math.ceil(this._kernels.reduce((e, t) => e + t + 0.5, 0));
  }
  _generateKernels() {
    let blur = this._blur;
    let quality = this._quality;
    let r = [blur];
    if (blur > 0) {
      let a = blur;
      let s = blur / quality;
      for (let i = 1; i < quality; i++) {
        a -= s;
        r.push(a);
      }
    }
    this._kernels = r;
    this._updatePadding();
  }
};
kawasePublicField(KawaseBlurFilter, "DEFAULT_OPTIONS", {
  strength: 4,
  quality: 3,
  clamp: false,
  pixelSize: { x: 1, y: 1 },
});
