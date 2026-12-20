var kawaseDefineProperty = Object.defineProperty;
var kawaseDefNormalProp = __name(
  (target, key, value) =>
    key in target
      ? kawaseDefineProperty(target, key, { enumerable: true, configurable: true, writable: true, value })
      : (target[key] = value),
  "__defNormalProp",
);
var kawasePublicField = __name((target, key, value) => {
  kawaseDefNormalProp(target, typeof key != "symbol" ? key + "" : key, value);
  return value;
}, "__publicField");
var KawaseBlurFilter = class KawaseBlurFilter extends FilterExport {
  static {
    __name(this, "_KawaseBlurFilter");
  }
  constructor(...args) {
    let options = args[0] ?? {};
    if (typeof options == "number" || Array.isArray(options)) {
      deprecation(
        "6.0.0",
        "KawaseBlurFilter constructor params are now options object. See params: { strength, quality, clamp, pixelSize }",
      );
      options = { strength: options };
      if (args[1] !== void 0) {
        options.quality = args[1];
      }
      if (args[2] !== void 0) {
        options.clamp = args[2];
      }
    }
    options = { ...KawaseBlurFilter.DEFAULT_OPTIONS, ...options };
    let gpuProgram = GpuProgram.from({
      vertex: { source: wgslVertex, entryPoint: "mainVertex" },
      fragment: { source: options?.clamp ? kawaseBlurClampWgsl : kawaseBlurWgsl, entryPoint: "mainFragment" },
    });
    let glProgram = GlProgramExport.from({
      vertex: defaultFilterVert,
      fragment: options?.clamp ? kawaseBlurClampFrag : kawaseBlurFrag,
      name: "kawase-blur-filter",
    });
    super({
      gpuProgram,
      glProgram,
      resources: { kawaseBlurUniforms: { uOffset: { value: new Float32Array(2), type: "vec2<f32>" } } },
    });
    kawasePublicField(this, "uniforms");
    kawasePublicField(this, "_pixelSize", { x: 0, y: 0 });
    kawasePublicField(this, "_clamp");
    kawasePublicField(this, "_kernels", []);
    kawasePublicField(this, "_blur");
    kawasePublicField(this, "_quality");
    this.uniforms = this.resources.kawaseBlurUniforms.uniforms;
    this.pixelSize = options.pixelSize ?? { x: 1, y: 1 };
    if (Array.isArray(options.strength)) {
      this.kernels = options.strength;
    } else {
      if (typeof options.strength == "number") {
        this._blur = options.strength;
        this.quality = options.quality ?? 3;
      }
    }
    this._clamp = !!options.clamp;
  }
  apply(filterManager, input, output, clearMode) {
    let texelSizeX = this.pixelSizeX / input.source.width;
    let texelSizeY = this.pixelSizeY / input.source.height;
    let offset;
    if (this._quality === 1 || this._blur === 0) {
      offset = this._kernels[0] + 0.5;
      this.uniforms.uOffset[0] = offset * texelSizeX;
      this.uniforms.uOffset[1] = offset * texelSizeY;
      filterManager.applyFilter(this, input, output, clearMode);
    } else {
      let sameSizeTexture = TexturePool.getSameSizeTexture(input);
      let sourceTexture = input;
      let targetTexture = sameSizeTexture;
      let swapTexture;
      let lastIndex = this._quality - 1;
      for (let i = 0; i < lastIndex; i++) {
        offset = this._kernels[i] + 0.5;
        this.uniforms.uOffset[0] = offset * texelSizeX;
        this.uniforms.uOffset[1] = offset * texelSizeY;
        filterManager.applyFilter(this, sourceTexture, targetTexture, true);
        swapTexture = sourceTexture;
        sourceTexture = targetTexture;
        targetTexture = swapTexture;
      }
      offset = this._kernels[lastIndex] + 0.5;
      this.uniforms.uOffset[0] = offset * texelSizeX;
      this.uniforms.uOffset[1] = offset * texelSizeY;
      filterManager.applyFilter(this, sourceTexture, output, clearMode);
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
  set quality(quality) {
    this._quality = Math.max(1, Math.round(quality));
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
  set pixelSize(pixelSize) {
    if (typeof pixelSize == "number") {
      this.pixelSizeX = this.pixelSizeY = pixelSize;
      return;
    }
    if (Array.isArray(pixelSize)) {
      this.pixelSizeX = pixelSize[0];
      this.pixelSizeY = pixelSize[1];
      return;
    }
    this._pixelSize = pixelSize;
  }
  get pixelSizeX() {
    return this.pixelSize.x;
  }
  set pixelSizeX(value) {
    this.pixelSize.x = value;
  }
  get pixelSizeY() {
    return this.pixelSize.y;
  }
  set pixelSizeY(value) {
    this.pixelSize.y = value;
  }
  get clamp() {
    return this._clamp;
  }
  _updatePadding() {
    this.padding = Math.ceil(this._kernels.reduce((sum, kernel) => sum + kernel + 0.5, 0));
  }
  _generateKernels() {
    let blur = this._blur;
    let quality = this._quality;
    let kernels = [blur];
    if (blur > 0) {
      let currentBlur = blur;
      let step = blur / quality;
      for (let i = 1; i < quality; i++) {
        currentBlur -= step;
        kernels.push(currentBlur);
      }
    }
    this._kernels = kernels;
    this._updatePadding();
  }
};
kawasePublicField(KawaseBlurFilter, "DEFAULT_OPTIONS", {
  strength: 4,
  quality: 3,
  clamp: false,
  pixelSize: { x: 1, y: 1 },
});
