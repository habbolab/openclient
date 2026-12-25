var dropShadowDefineProperty = Object.defineProperty;
var dropShadowDefNormalProp = __name(
  (target, key, value) =>
    key in target
      ? dropShadowDefineProperty(target, key, { enumerable: true, configurable: true, writable: true, value })
      : (target[key] = value),
  "__defNormalProp",
);
var dropShadowPublicField = __name((target, key, value) => {
  dropShadowDefNormalProp(target, typeof key != "symbol" ? key + "" : key, value);
  return value;
}, "__publicField");
var DropShadowFilter = class DropShadowFilter extends FilterExport {
  static {
    __name(this, "_DropShadowFilter");
  }
  constructor(options) {
    options = { ...DropShadowFilter.DEFAULT_OPTIONS, ...options };
    let gpuProgram = GpuProgram.from({
      vertex: { source: wgslVertex, entryPoint: "mainVertex" },
      fragment: { source: dropShadowWgsl, entryPoint: "mainFragment" },
    });
    let glProgram = GlProgramExport.from({
      vertex: defaultFilterVert,
      fragment: dropShadowFragment,
      name: "drop-shadow-filter",
    });
    super({
      gpuProgram,
      glProgram,
      resources: {
        dropShadowUniforms: {
          uAlpha: { value: options.alpha, type: "f32" },
          uColor: { value: new Float32Array(3), type: "vec3<f32>" },
          uOffset: { value: options.offset, type: "vec2<f32>" },
        },
      },
      resolution: options.resolution,
    });
    dropShadowPublicField(this, "uniforms");
    dropShadowPublicField(this, "shadowOnly", false);
    dropShadowPublicField(this, "_color");
    dropShadowPublicField(this, "_blurFilter");
    dropShadowPublicField(this, "_basePass");
    this.uniforms = this.resources.dropShadowUniforms.uniforms;
    this._color = new ColorClass();
    this.color = options.color ?? 0;
    this._blurFilter = new KawaseBlurFilterExport({
      strength: options.kernels ?? options.blur,
      quality: options.kernels ? void 0 : options.quality,
    });
    this._basePass = new FilterExport({
      gpuProgram: GpuProgram.from({
        vertex: { source: wgslVertex, entryPoint: "mainVertex" },
        fragment: {
          source: `
                    @group(0) @binding(1) var uTexture: texture_2d<f32>; 
                    @group(0) @binding(2) var uSampler: sampler;
                    @fragment
                    fn mainFragment(
                        @builtin(position) position: vec4<f32>,
                        @location(0) uv : vec2<f32>
                    ) -> @location(0) vec4<f32> {
                        return textureSample(uTexture, uSampler, uv);
                    }
                    `,
          entryPoint: "mainFragment",
        },
      }),
      glProgram: GlProgramExport.from({
        vertex: defaultFilterVert,
        fragment: `
                in vec2 vTextureCoord;
                out vec4 finalColor;
                uniform sampler2D uTexture;

                void main(void){
                    finalColor = texture(uTexture, vTextureCoord);
                }
                `,
        name: "drop-shadow-filter",
      }),
      resources: {},
    });
    Object.assign(this, options);
  }
  apply(filterManager, input, output, clearMode) {
    let sameSizeTexture = TexturePool.getSameSizeTexture(input);
    filterManager.applyFilter(this, input, sameSizeTexture, true);
    this._blurFilter.apply(filterManager, sameSizeTexture, output, clearMode);
    if (!this.shadowOnly) {
      filterManager.applyFilter(this._basePass, input, output, false);
    }
    TexturePool.returnTexture(sameSizeTexture);
  }
  get offset() {
    return this.uniforms.uOffset;
  }
  set offset(value) {
    this.uniforms.uOffset = value;
    this._updatePadding();
  }
  get offsetX() {
    return this.offset.x;
  }
  set offsetX(value) {
    this.offset.x = value;
    this._updatePadding();
  }
  get offsetY() {
    return this.offset.y;
  }
  set offsetY(value) {
    this.offset.y = value;
    this._updatePadding();
  }
  get color() {
    return this._color.value;
  }
  set color(value) {
    this._color.setValue(value);
    let [red, green, blue] = this._color.toArray();
    this.uniforms.uColor[0] = red;
    this.uniforms.uColor[1] = green;
    this.uniforms.uColor[2] = blue;
  }
  get alpha() {
    return this.uniforms.uAlpha;
  }
  set alpha(value) {
    this.uniforms.uAlpha = value;
  }
  get blur() {
    return this._blurFilter.strength;
  }
  set blur(value) {
    this._blurFilter.strength = value;
    this._updatePadding();
  }
  get quality() {
    return this._blurFilter.quality;
  }
  set quality(value) {
    this._blurFilter.quality = value;
    this._updatePadding();
  }
  get kernels() {
    return this._blurFilter.kernels;
  }
  set kernels(value) {
    this._blurFilter.kernels = value;
  }
  get pixelSize() {
    return this._blurFilter.pixelSize;
  }
  set pixelSize(value) {
    if (typeof value == "number") {
      value = { x: value, y: value };
    }
    if (Array.isArray(value)) {
      value = { x: value[0], y: value[1] };
    }
    this._blurFilter.pixelSize = value;
  }
  get pixelSizeX() {
    return this._blurFilter.pixelSizeX;
  }
  set pixelSizeX(value) {
    this._blurFilter.pixelSizeX = value;
  }
  get pixelSizeY() {
    return this._blurFilter.pixelSizeY;
  }
  set pixelSizeY(value) {
    this._blurFilter.pixelSizeY = value;
  }
  _updatePadding() {
    let maxOffset = Math.max(Math.abs(this.offsetX), Math.abs(this.offsetY));
    this.padding = maxOffset + this.blur * 2 + this.quality * 4;
  }
};
dropShadowPublicField(DropShadowFilter, "DEFAULT_OPTIONS", {
  offset: { x: 4, y: 4 },
  color: 0,
  alpha: 0.5,
  shadowOnly: false,
  kernels: void 0,
  blur: 2,
  quality: 3,
  pixelSize: { x: 1, y: 1 },
  resolution: 1,
});
