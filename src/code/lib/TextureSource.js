function resolveViewDimension(i) {
  return i.viewDimension ? i.viewDimension : i.depth ? "3d" : i.arrayLayerCount > 1 ? "2d-array" : "2d";
}
function validateTextureShape(i, e, t) {
  if (i.depth !== void 0 && typeof i.depth != "number")
    throw new Error(
      `[TextureSource] depth is a 3D texture's depth in texels, but got ${i.depth}. For a depth buffer, use the depth option of a RenderTarget or the renderer.`,
    );
  if (i.depth && i.arrayLayerCount > 1)
    throw new Error(
      "[TextureSource] depth and arrayLayerCount can't be combined: use depth for a 3D texture or arrayLayerCount for a 2D array.",
    );
  if (i.depth && e !== "3d")
    throw new Error(
      `[TextureSource] depth makes a 3D texture, but viewDimension is '${e}'. Use arrayLayerCount for layered textures.`,
    );
  if (e === "3d" && i.arrayLayerCount > 1)
    throw new Error("[TextureSource] a 3D texture takes depth, not arrayLayerCount.");
  if (i.dimensions && i.dimensions !== t)
    throw new Error(
      `[TextureSource] dimensions '${i.dimensions}' doesn't match viewDimension '${e}'. Leave dimensions out; it is derived from the view.`,
    );
  if (i.dimensions) {
    deprecation(v8_22_0, "TextureSource dimensions is derived from viewDimension and depth; leave it out.");
  }
  if (t === "3d" && i.antialias)
    throw new Error("[TextureSource] a 3D texture can't be antialiased: WebGPU has no multisampled 3D textures.");
}
var TextureSource;
var TextureSourceRef;
var initTextureSource = __esm(() => {
  "use strict";

  initEventEmitter();
  initPow2();
  initDefinedProps();
  initUid();
  initDeprecation();
  initTextureStyle();
  TextureSource = class TextureSource extends EventEmitter {
    static {
      __name(this, "_TextureSource");
    }
    constructor(options = {}) {
      super();
      this.options = options;
      this._gpuData = Object.create(null);
      this._gcLastUsed = -1;
      this.uid = uid("textureSource");
      this._resourceType = "textureSource";
      this._resourceId = uid("resource");
      this.uploadMethodId = "unknown";
      this._resolution = 1;
      this.pixelWidth = 1;
      this.pixelHeight = 1;
      this.width = 1;
      this.height = 1;
      this.sampleCount = 1;
      this.mipLevelCount = 1;
      this.autoGenerateMipmaps = false;
      this.format = "rgba8unorm";
      this.dimension = "2d";
      this.viewDimension = "2d";
      this.arrayLayerCount = 1;
      this.depth = 1;
      this._ownsStyle = false;
      this.antialias = false;
      this.transient = false;
      this.storage = false;
      this._batchTick = -1;
      this._textureBindLocation = -1;
      let t = options;
      options = { ...TextureSource.defaultOptions, ...options };
      let r = resolveViewDimension(options);
      let a = r === "3d" || r === "1d" ? r : "2d";
      validateTextureShape(t, r, a);
      this.label = options.label ?? "";
      this.resource = options.resource;
      this.autoGarbageCollect = options.autoGarbageCollect;
      this._resolution = options.resolution;
      if (options.width) {
        this.pixelWidth = options.width * this._resolution;
      } else {
        this.pixelWidth = this.resource ? (this.resourceWidth ?? 1) : 1;
      }
      if (options.height) {
        this.pixelHeight = options.height * this._resolution;
      } else {
        this.pixelHeight = this.resource ? (this.resourceHeight ?? 1) : 1;
      }
      this.width = this.pixelWidth / this._resolution;
      this.height = this.pixelHeight / this._resolution;
      this.format = options.format;
      this.dimension = a;
      this.viewDimension = r;
      this.arrayLayerCount = options.arrayLayerCount;
      this.depth = a === "3d" ? (options.depth ?? 1) : 1;
      this.mipLevelCount = options.mipLevelCount;
      this.autoGenerateMipmaps = options.autoGenerateMipmaps;
      this.sampleCount = options.sampleCount;
      this.antialias = a === "3d" ? false : options.antialias;
      this.transient = options.transient ?? false;
      this.storage = options.storage ?? false;
      this.alphaMode = options.alphaMode;
      this.style = new PixiTextureStyle(definedProps(options));
      this._ownsStyle = true;
      this.destroyed = false;
      this._refreshPOT();
    }
    get depthOrArrayLayers() {
      return this.dimension === "3d" ? this.depth : this.arrayLayerCount || 1;
    }
    get source() {
      return this;
    }
    get style() {
      return this._style;
    }
    set style(style) {
      if (this.style !== style) {
        this._ownsStyle = false;
        this._style?.off("change", this._onStyleChange, this);
        this._style = style;
        this._style?.on("change", this._onStyleChange, this);
        this._onStyleChange();
      }
    }
    set maxAnisotropy(e) {
      this._style.maxAnisotropy = e;
    }
    get maxAnisotropy() {
      return this._style.maxAnisotropy;
    }
    get addressMode() {
      return this._style.addressMode;
    }
    set addressMode(e) {
      this._style.addressMode = e;
    }
    get repeatMode() {
      return this._style.addressMode;
    }
    set repeatMode(e) {
      this._style.addressMode = e;
    }
    get magFilter() {
      return this._style.magFilter;
    }
    set magFilter(e) {
      this._style.magFilter = e;
    }
    get minFilter() {
      return this._style.minFilter;
    }
    set minFilter(e) {
      this._style.minFilter = e;
    }
    get mipmapFilter() {
      return this._style.mipmapFilter;
    }
    set mipmapFilter(e) {
      this._style.mipmapFilter = e;
    }
    get lodMinClamp() {
      return this._style.lodMinClamp;
    }
    set lodMinClamp(e) {
      this._style.lodMinClamp = e;
    }
    get lodMaxClamp() {
      return this._style.lodMaxClamp;
    }
    set lodMaxClamp(e) {
      this._style.lodMaxClamp = e;
    }
    _onStyleChange() {
      this.emit("styleChange", this);
    }
    update() {
      if (this.resource) {
        let resolution = this._resolution;
        if (this.resize(this.resourceWidth / resolution, this.resourceHeight / resolution)) return;
      }
      this.emit("update", this);
    }
    destroy() {
      this.destroyed = true;
      this.unload();
      this.emit("destroy", this);
      if (this._style) {
        if (this._ownsStyle) {
          this._style.destroy();
        }
        this._style = null;
      }
      this.uploadMethodId = null;
      this.resource = null;
      this.removeAllListeners();
    }
    unload() {
      this._resourceId = uid("resource");
      this.emit("change", this);
      this.emit("unload", this);
      for (let e in this._gpuData) this._gpuData[e]?.destroy?.();
      this._gpuData = Object.create(null);
    }
    get resourceWidth() {
      let { resource: e } = this;
      return e.naturalWidth || e.videoWidth || e.displayWidth || e.width;
    }
    get resourceHeight() {
      let { resource: e } = this;
      return e.naturalHeight || e.videoHeight || e.displayHeight || e.height;
    }
    get resolution() {
      return this._resolution;
    }
    set resolution(resolution) {
      if (this._resolution !== resolution) {
        this._resolution = resolution;
        this.width = this.pixelWidth / resolution;
        this.height = this.pixelHeight / resolution;
      }
    }
    resize(e, t, resolution) {
      if (!resolution) {
        resolution = this._resolution;
      }
      if (!e) {
        e = this.width;
      }
      if (!t) {
        t = this.height;
      }
      let a = Math.round(e * resolution);
      let s = Math.round(t * resolution);
      this.width = a / resolution;
      this.height = s / resolution;
      this._resolution = resolution;
      return this.pixelWidth === a && this.pixelHeight === s
        ? false
        : (this._refreshPOT(),
          (this.pixelWidth = a),
          (this.pixelHeight = s),
          this.emit("resize", this),
          (this._resourceId = uid("resource")),
          this.emit("change", this),
          true);
    }
    updateMipmaps() {
      if (this.autoGenerateMipmaps && this.mipLevelCount > 1) {
        this.emit("updateMipmaps", this);
      }
    }
    set wrapMode(e) {
      this._style.wrapMode = e;
    }
    get wrapMode() {
      return this._style.wrapMode;
    }
    set scaleMode(e) {
      this._style.scaleMode = e;
    }
    get scaleMode() {
      return this._style.scaleMode;
    }
    _refreshPOT() {
      this.isPowerOfTwo = isPow2(this.pixelWidth) && isPow2(this.pixelHeight);
    }
    static test(e) {
      throw new Error("Unimplemented");
    }
  };
  TextureSource.defaultOptions = {
    resolution: 1,
    format: "bgra8unorm",
    alphaMode: "premultiply-alpha-on-upload",
    arrayLayerCount: 1,
    mipLevelCount: 1,
    autoGenerateMipmaps: false,
    sampleCount: 1,
    antialias: false,
    autoGarbageCollect: false,
  };
  TextureSourceRef = TextureSource;
  __name(resolveViewDimension, "resolveViewDimension");
  __name(validateTextureShape, "validateTextureShape");
});
