var ViewSystem;
var ViewSystemExport;
var initViewSystem = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initRectangle();
  initDeprecation();
  initRendererType();
  initRenderTarget();
  initCanvasPool();
  initTexturePool();
  initGetCanvasTexture();
  ViewSystem = class ViewSystem {
    static {
      __name(this, "_ViewSystem");
    }
    get autoDensity() {
      return this.texture.source.autoDensity;
    }
    set autoDensity(value) {
      this.texture.source.autoDensity = value;
    }
    get resolution() {
      return this.texture.source._resolution;
    }
    set resolution(value) {
      this.texture.source.resize(this.texture.source.width, this.texture.source.height, value);
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    init(options) {
      options = { ...ViewSystem.defaultOptions, ...options };
      if (options.view) {
        deprecation(v8_0_0, "ViewSystem.view has been renamed to ViewSystem.canvas");
        options.canvas = options.view;
      }
      this.screen = new Rectangle(0, 0, options.width, options.height);
      this.canvas = options.canvas || DOMAdapter.get().createCanvas();
      this.antialias = !!options.antialias;
      let { depth, ...textureOptions } = options;
      if (!textureOptions.format && this._renderer.type === RendererType.WEBGPU) {
        textureOptions.format = DOMAdapter.get().getNavigator().gpu.getPreferredCanvasFormat();
      }
      this.texture = getCanvasTexture(this.canvas, textureOptions);
      this.renderTarget = new RenderTargetExport({ colorTextures: [this.texture], depth: !!depth, isRoot: true });
      this.texture.source.transparent = options.backgroundAlpha < 1;
      this.texture.source.on("resize", this._updateScreenSize, this);
      this.resolution = options.resolution;
      this._updateScreenSize();
    }
    resize(desiredScreenWidth, desiredScreenHeight, resolution) {
      this.texture.source.resize(desiredScreenWidth, desiredScreenHeight, resolution);
      this._updateScreenSize();
      this.screen.width = this.texture.frame.width;
      this.screen.height = this.texture.frame.height;
    }
    destroy(options = false) {
      if ((typeof options == "boolean" ? options : !!options?.removeView) && this.canvas.parentNode) {
        this.canvas.parentNode.removeChild(this.canvas);
      }
      this.texture.source.off("resize", this._updateScreenSize, this);
      TexturePool.removeScreen(this._renderer.uid);
      CanvasPool.removeScreen(this._renderer.uid);
      this.texture.destroy();
    }
    _updateScreenSize() {
      let { pixelWidth, pixelHeight } = this.texture.source;
      let uid = this._renderer.uid;
      TexturePool.setScreenSize(uid, pixelWidth, pixelHeight, this.resolution);
      CanvasPool.setScreenSize(uid, pixelWidth, pixelHeight);
    }
  };
  ViewSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "view",
    priority: 0,
  };
  ViewSystem.defaultOptions = { width: 800, height: 600, autoDensity: false, antialias: false };
  ViewSystemExport = ViewSystem;
});
