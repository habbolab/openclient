function resolveViewDimension(options) {
  return options.viewDimension
    ? options.viewDimension
    : options.depth
      ? "3d"
      : options.arrayLayerCount > 1
        ? "2d-array"
        : "2d";
}
function validateTextureShape(options, viewDimension, dimension) {
  if (options.depth !== void 0 && typeof options.depth != "number")
    throw new Error(
      `[TextureSource] depth is a 3D texture's depth in texels, but got ${options.depth}. For a depth buffer, use the depth option of a RenderTarget or the renderer.`,
    );
  if (options.depth && options.arrayLayerCount > 1)
    throw new Error(
      "[TextureSource] depth and arrayLayerCount can't be combined: use depth for a 3D texture or arrayLayerCount for a 2D array.",
    );
  if (options.depth && viewDimension !== "3d")
    throw new Error(
      `[TextureSource] depth makes a 3D texture, but viewDimension is '${viewDimension}'. Use arrayLayerCount for layered textures.`,
    );
  if (viewDimension === "3d" && options.arrayLayerCount > 1)
    throw new Error("[TextureSource] a 3D texture takes depth, not arrayLayerCount.");
  if (options.dimensions && options.dimensions !== dimension)
    throw new Error(
      `[TextureSource] dimensions '${options.dimensions}' doesn't match viewDimension '${viewDimension}'. Leave dimensions out; it is derived from the view.`,
    );
  if (options.dimensions) {
    deprecation(v8_22_0, "TextureSource dimensions is derived from viewDimension and depth; leave it out.");
  }
  if (dimension === "3d" && options.antialias)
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
      let userOptions = options;
      options = { ...TextureSource.defaultOptions, ...options };
      let viewDimension = resolveViewDimension(options);
      let dimension = viewDimension === "3d" || viewDimension === "1d" ? viewDimension : "2d";
      validateTextureShape(userOptions, viewDimension, dimension);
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
      this.dimension = dimension;
      this.viewDimension = viewDimension;
      this.arrayLayerCount = options.arrayLayerCount;
      this.depth = dimension === "3d" ? (options.depth ?? 1) : 1;
      this.mipLevelCount = options.mipLevelCount;
      this.autoGenerateMipmaps = options.autoGenerateMipmaps;
      this.sampleCount = options.sampleCount;
      this.antialias = dimension === "3d" ? false : options.antialias;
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
    set maxAnisotropy(maxAnisotropy) {
      this._style.maxAnisotropy = maxAnisotropy;
    }
    get maxAnisotropy() {
      return this._style.maxAnisotropy;
    }
    get addressMode() {
      return this._style.addressMode;
    }
    set addressMode(addressMode) {
      this._style.addressMode = addressMode;
    }
    get repeatMode() {
      return this._style.addressMode;
    }
    set repeatMode(repeatMode) {
      this._style.addressMode = repeatMode;
    }
    get magFilter() {
      return this._style.magFilter;
    }
    set magFilter(magFilter) {
      this._style.magFilter = magFilter;
    }
    get minFilter() {
      return this._style.minFilter;
    }
    set minFilter(minFilter) {
      this._style.minFilter = minFilter;
    }
    get mipmapFilter() {
      return this._style.mipmapFilter;
    }
    set mipmapFilter(mipmapFilter) {
      this._style.mipmapFilter = mipmapFilter;
    }
    get lodMinClamp() {
      return this._style.lodMinClamp;
    }
    set lodMinClamp(lodMinClamp) {
      this._style.lodMinClamp = lodMinClamp;
    }
    get lodMaxClamp() {
      return this._style.lodMaxClamp;
    }
    set lodMaxClamp(lodMaxClamp) {
      this._style.lodMaxClamp = lodMaxClamp;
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
      for (let key in this._gpuData) this._gpuData[key]?.destroy?.();
      this._gpuData = Object.create(null);
    }
    get resourceWidth() {
      let { resource } = this;
      return resource.naturalWidth || resource.videoWidth || resource.displayWidth || resource.width;
    }
    get resourceHeight() {
      let { resource } = this;
      return resource.naturalHeight || resource.videoHeight || resource.displayHeight || resource.height;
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
    resize(width, height, resolution) {
      if (!resolution) {
        resolution = this._resolution;
      }
      if (!width) {
        width = this.width;
      }
      if (!height) {
        height = this.height;
      }
      let pixelWidth = Math.round(width * resolution);
      let pixelHeight = Math.round(height * resolution);
      this.width = pixelWidth / resolution;
      this.height = pixelHeight / resolution;
      this._resolution = resolution;
      return this.pixelWidth === pixelWidth && this.pixelHeight === pixelHeight
        ? false
        : (this._refreshPOT(),
          (this.pixelWidth = pixelWidth),
          (this.pixelHeight = pixelHeight),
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
    set wrapMode(wrapMode) {
      this._style.wrapMode = wrapMode;
    }
    get wrapMode() {
      return this._style.wrapMode;
    }
    set scaleMode(scaleMode) {
      this._style.scaleMode = scaleMode;
    }
    get scaleMode() {
      return this._style.scaleMode;
    }
    _refreshPOT() {
      this.isPowerOfTwo = isPow2(this.pixelWidth) && isPow2(this.pixelHeight);
    }
    static test(source) {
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
