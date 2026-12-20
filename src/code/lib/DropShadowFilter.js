var dropShadowDefineProperty = Object.defineProperty;
var dropShadowDefNormalProp = __name(
  (i, e, t) =>
    e in i
      ? dropShadowDefineProperty(i, e, { enumerable: true, configurable: true, writable: true, value: t })
      : (i[e] = t),
  "__defNormalProp",
);
var dropShadowPublicField = __name((i, e, t) => {
  dropShadowDefNormalProp(i, typeof e != "symbol" ? e + "" : e, t);
  return t;
}, "__publicField");
var DropShadowFilter = class DropShadowFilter extends FilterExport {
  static {
    __name(this, "_DropShadowFilter");
  }
  constructor(e) {
    e = { ...DropShadowFilter.DEFAULT_OPTIONS, ...e };
    let t = GpuProgram.from({
      vertex: { source: wgslVertex, entryPoint: "mainVertex" },
      fragment: { source: dropShadowWgsl, entryPoint: "mainFragment" },
    });
    let r = GlProgramExport.from({
      vertex: defaultFilterVert,
      fragment: dropShadowFragment,
      name: "drop-shadow-filter",
    });
    super({
      gpuProgram: t,
      glProgram: r,
      resources: {
        dropShadowUniforms: {
          uAlpha: { value: e.alpha, type: "f32" },
          uColor: { value: new Float32Array(3), type: "vec3<f32>" },
          uOffset: { value: e.offset, type: "vec2<f32>" },
        },
      },
      resolution: e.resolution,
    });
    dropShadowPublicField(this, "uniforms");
    dropShadowPublicField(this, "shadowOnly", false);
    dropShadowPublicField(this, "_color");
    dropShadowPublicField(this, "_blurFilter");
    dropShadowPublicField(this, "_basePass");
    this.uniforms = this.resources.dropShadowUniforms.uniforms;
    this._color = new ___a();
    this.color = e.color ?? 0;
    this._blurFilter = new KawaseBlurFilterExport({
      strength: e.kernels ?? e.blur,
      quality: e.kernels ? void 0 : e.quality,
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
    Object.assign(this, e);
  }
  apply(e, t, r, a) {
    let sameSizeTexture = TexturePool.getSameSizeTexture(t);
    e.applyFilter(this, t, sameSizeTexture, true);
    this._blurFilter.apply(e, sameSizeTexture, r, a);
    if (!this.shadowOnly) {
      e.applyFilter(this._basePass, t, r, false);
    }
    TexturePool.returnTexture(sameSizeTexture);
  }
  get offset() {
    return this.uniforms.uOffset;
  }
  set offset(e) {
    this.uniforms.uOffset = e;
    this._updatePadding();
  }
  get offsetX() {
    return this.offset.x;
  }
  set offsetX(e) {
    this.offset.x = e;
    this._updatePadding();
  }
  get offsetY() {
    return this.offset.y;
  }
  set offsetY(e) {
    this.offset.y = e;
    this._updatePadding();
  }
  get color() {
    return this._color.value;
  }
  set color(e) {
    this._color.setValue(e);
    let [t, r, a] = this._color.toArray();
    this.uniforms.uColor[0] = t;
    this.uniforms.uColor[1] = r;
    this.uniforms.uColor[2] = a;
  }
  get alpha() {
    return this.uniforms.uAlpha;
  }
  set alpha(e) {
    this.uniforms.uAlpha = e;
  }
  get blur() {
    return this._blurFilter.strength;
  }
  set blur(e) {
    this._blurFilter.strength = e;
    this._updatePadding();
  }
  get quality() {
    return this._blurFilter.quality;
  }
  set quality(e) {
    this._blurFilter.quality = e;
    this._updatePadding();
  }
  get kernels() {
    return this._blurFilter.kernels;
  }
  set kernels(e) {
    this._blurFilter.kernels = e;
  }
  get pixelSize() {
    return this._blurFilter.pixelSize;
  }
  set pixelSize(e) {
    if (typeof e == "number") {
      e = { x: e, y: e };
    }
    if (Array.isArray(e)) {
      e = { x: e[0], y: e[1] };
    }
    this._blurFilter.pixelSize = e;
  }
  get pixelSizeX() {
    return this._blurFilter.pixelSizeX;
  }
  set pixelSizeX(e) {
    this._blurFilter.pixelSizeX = e;
  }
  get pixelSizeY() {
    return this._blurFilter.pixelSizeY;
  }
  set pixelSizeY(e) {
    this._blurFilter.pixelSizeY = e;
  }
  _updatePadding() {
    let e = Math.max(Math.abs(this.offsetX), Math.abs(this.offsetY));
    this.padding = e + this.blur * 2 + this.quality * 4;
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
