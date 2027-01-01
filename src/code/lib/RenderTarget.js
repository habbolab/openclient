var RenderTarget;
var RenderTargetExport;
var initRenderTarget = __esm(() => {
  "use strict";

  initEventEmitter();
  initUid();
  initTextureSource();
  initTexture();
  RenderTarget = class RenderTarget extends EventEmitter {
    static {
      __name(this, "_RenderTarget");
    }
    constructor(options = {}) {
      super();
      this.uid = uid("renderTarget");
      this.colorAttachments = [];
      this.dirtyId = 0;
      this.isRoot = false;
      this._size = new Float32Array(2);
      this._managedColorTextures = false;
      this._managedDepthStencilTexture = false;
      this._depth = false;
      this._stencil = false;
      this._colorTextures = null;
      let normalized = "colorAttachments" in options ? options : this._normalizeOptions(options);
      this.isRoot = normalized.isRoot ?? false;
      this.label = normalized.label;
      this.colorAttachments = normalized.colorAttachments;
      this.depthStencilAttachment = normalized.depthStencilAttachment;
      if (this.depthStencilAttachment) {
        let format = this.depthStencilAttachment.texture.format;
        if (!this._depth) {
          this._depth = format.includes("depth");
        }
        if (!this._stencil) {
          this._stencil = format.includes("stencil");
        }
      }
      if (this.colorAttachments.length === 0 && !this.depthStencilAttachment)
        throw new Error(
          "[RenderTarget] no color textures or depth textures were provided. Provide a depthStencilTexture or set depth/stencil to true when using colorTextures: 0.",
        );
      if (this.colorAttachments.length > 0) {
        let colorTexture = this.colorTexture;
        this.resize(colorTexture.width, colorTexture.height, colorTexture._resolution);
      }
      if (this.sizeSource) {
        this.sizeSource.on("resize", this.onSourceResize, this);
      }
    }
    _normalizeOptions(options) {
      let resolvedOptions = { ...RenderTarget.defaultOptions, ...options };
      let colorAttachments = [];
      let depthStencilAttachment;
      if (typeof resolvedOptions.colorTextures == "number") {
        if (resolvedOptions.colorTextures > 0) {
          this._managedColorTextures = true;
          for (let i = 0; i < resolvedOptions.colorTextures; i++)
            colorAttachments.push({
              texture: new TextureSourceRef({
                width: resolvedOptions.width,
                height: resolvedOptions.height,
                resolution: resolvedOptions.resolution,
                antialias: resolvedOptions.antialias,
              }),
              storeOp: "store",
            });
        }
      } else
        resolvedOptions.colorTextures.forEach((colorTexture) => {
          colorAttachments.push({ texture: colorTexture.source, storeOp: "store" });
        });
      let autoDepthStencil = resolvedOptions.depthStencilTexture === true;
      this._depth = !!(resolvedOptions.depth || autoDepthStencil);
      this._stencil = !!(resolvedOptions.stencil || autoDepthStencil);
      if (
        resolvedOptions.depthStencilTexture instanceof Texture ||
        resolvedOptions.depthStencilTexture instanceof TextureSourceRef
      ) {
        if (resolvedOptions.isRoot)
          throw new Error(
            "[RenderTarget] cannot attach a depth-stencil texture to the screen \u2014 the canvas owns its own depth/stencil buffers. Render to a texture target instead.",
          );
        depthStencilAttachment = { texture: resolvedOptions.depthStencilTexture.source };
      } else if (
        (autoDepthStencil && !resolvedOptions.isRoot) ||
        ((resolvedOptions.stencil || resolvedOptions.depth) && colorAttachments.length === 0)
      ) {
        depthStencilAttachment = this._createDepthStencilTexture(
          resolvedOptions.width,
          resolvedOptions.height,
          resolvedOptions.resolution,
        );
      }
      return { colorAttachments, depthStencilAttachment, isRoot: resolvedOptions.isRoot, label: resolvedOptions.label };
    }
    get size() {
      let size = this._size;
      size[0] = this.pixelWidth;
      size[1] = this.pixelHeight;
      return size;
    }
    get width() {
      return this.sizeSource.width;
    }
    get height() {
      return this.sizeSource.height;
    }
    get pixelWidth() {
      return this.sizeSource.pixelWidth;
    }
    get pixelHeight() {
      return this.sizeSource.pixelHeight;
    }
    get resolution() {
      return this.sizeSource._resolution;
    }
    get colorTextures() {
      if (!this._colorTextures) {
        this._colorTextures = this.colorAttachments.map((attachment) => attachment.texture);
      }
      return this._colorTextures;
    }
    get depthStencilTexture() {
      return this.depthStencilAttachment?.texture ?? null;
    }
    get depth() {
      return this._depth;
    }
    get stencil() {
      return this._stencil;
    }
    get colorTexture() {
      return this.colorAttachments[0]?.texture;
    }
    get sizeSource() {
      return this.colorAttachments[0]?.texture ?? this.depthStencilAttachment?.texture;
    }
    onSourceResize(event) {
      this.resize(event.width, event.height, event._resolution, true);
    }
    ensureDepthStencilTexture() {
      this._createDepthStencilTexture(this.sizeSource.width, this.sizeSource.height, this.sizeSource._resolution);
      this._depth = true;
      this._stencil = true;
    }
    resize(width, height, resolution = this.resolution, isSourceResize = false) {
      this.dirtyId++;
      this.colorAttachments.forEach((attachment, index) => {
        if (!(isSourceResize && index === 0)) {
          attachment.texture.resize(width, height, resolution);
        }
      });
      if (this.depthStencilAttachment) {
        if (isSourceResize && this.colorAttachments.length === 0) return;
        this.depthStencilAttachment.texture.resize(width, height, resolution);
      }
    }
    destroy() {
      if (!(!this.colorAttachments && !this.depthStencilAttachment)) {
        this.emit("destroy", this);
        this.sizeSource.off("resize", this.onSourceResize, this);
        if (this._managedColorTextures) {
          this.colorAttachments.forEach((attachment) => {
            attachment.texture.destroy();
          });
        }
        if (this.depthStencilAttachment) {
          if (this._managedDepthStencilTexture) {
            this.depthStencilAttachment.texture.destroy();
          }
          delete this.depthStencilAttachment;
        }
        this.colorAttachments = null;
        this._colorTextures = null;
        this.removeAllListeners();
      }
    }
    _createDepthStencilTexture(width, height, resolution) {
      if (this.depthStencilAttachment) return this.depthStencilAttachment;
      let textureSourceRef = new TextureSourceRef({
        width,
        height,
        resolution,
        format: "depth24plus-stencil8",
        autoGenerateMipmaps: false,
        antialias: false,
        mipLevelCount: 1,
      });
      textureSourceRef.resize(width, height, resolution);
      this._managedDepthStencilTexture = true;
      this.depthStencilAttachment = { texture: textureSourceRef };
      return this.depthStencilAttachment;
    }
  };
  RenderTarget.defaultOptions = {
    width: 0,
    height: 0,
    resolution: 1,
    colorTextures: 1,
    stencil: false,
    depth: false,
    antialias: false,
    isRoot: false,
  };
  RenderTargetExport = RenderTarget;
});
