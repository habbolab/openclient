var CanvasSource;
var initCanvasSource = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initTextureSource();
  CanvasSource = class extends TextureSourceRef {
    static {
      __name(this, "CanvasSource");
    }
    constructor(options) {
      if (!options.resource) {
        options.resource = DOMAdapter.get().createCanvas();
      }
      if (!options.width) {
        options.width = options.resource.width;
        if (!options.autoDensity) {
          options.width /= options.resolution;
        }
      }
      if (!options.height) {
        options.height = options.resource.height;
        if (!options.autoDensity) {
          options.height /= options.resolution;
        }
      }
      super(options);
      this.uploadMethodId = "image";
      this.autoDensity = options.autoDensity;
      this.resizeCanvas();
      this.transparent = !!options.transparent;
    }
    resizeCanvas() {
      if (this.autoDensity && "style" in this.resource) {
        this.resource.style.width = `${this.width}px`;
        this.resource.style.height = `${this.height}px`;
      }
      if (this.resource.width !== this.pixelWidth || this.resource.height !== this.pixelHeight) {
        this.resource.width = this.pixelWidth;
        this.resource.height = this.pixelHeight;
      }
    }
    resize(width = this.width, height = this.height, resolution = this._resolution) {
      let resized = super.resize(width, height, resolution);
      if (resized) {
        this.resizeCanvas();
      }
      return resized;
    }
    static test(resource) {
      return (
        (globalThis.HTMLCanvasElement && resource instanceof HTMLCanvasElement) ||
        (globalThis.OffscreenCanvas && resource instanceof OffscreenCanvas)
      );
    }
    get context2D() {
      return this._context2D || (this._context2D = this.resource.getContext("2d"));
    }
  };
  CanvasSource.extension = ExtensionType.TextureSource;
});
