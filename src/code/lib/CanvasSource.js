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
    constructor(e) {
      if (!e.resource) {
        e.resource = DOMAdapter.get().createCanvas();
      }
      if (!e.width) {
        e.width = e.resource.width;
        if (!e.autoDensity) {
          e.width /= e.resolution;
        }
      }
      if (!e.height) {
        e.height = e.resource.height;
        if (!e.autoDensity) {
          e.height /= e.resolution;
        }
      }
      super(e);
      this.uploadMethodId = "image";
      this.autoDensity = e.autoDensity;
      this.resizeCanvas();
      this.transparent = !!e.transparent;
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
    resize(e = this.width, t = this.height, r = this._resolution) {
      let a = super.resize(e, t, r);
      if (a) {
        this.resizeCanvas();
      }
      return a;
    }
    static test(e) {
      return (
        (globalThis.HTMLCanvasElement && e instanceof HTMLCanvasElement) ||
        (globalThis.OffscreenCanvas && e instanceof OffscreenCanvas)
      );
    }
    get context2D() {
      return this._context2D || (this._context2D = this.resource.getContext("2d"));
    }
  };
  CanvasSource.extension = ExtensionType.TextureSource;
});
