var BackgroundSystem;
var BackgroundSystemExport;
var initBackgroundSystem = __esm(() => {
  "use strict";

  initColor();
  initExtensions();
  initWarn();
  BackgroundSystem = class BackgroundSystem {
    static {
      __name(this, "_BackgroundSystem");
    }
    constructor() {
      this.clearBeforeRender = true;
      this._backgroundColor = new ColorClass(0);
      this.color = this._backgroundColor;
      this.alpha = 1;
    }
    init(options) {
      options = { ...BackgroundSystem.defaultOptions, ...options };
      this.clearBeforeRender = options.clearBeforeRender;
      this.color = options.background || options.backgroundColor || this._backgroundColor;
      this.alpha = options.backgroundAlpha;
      this._backgroundColor.setAlpha(options.backgroundAlpha);
    }
    get color() {
      return this._backgroundColor;
    }
    set color(color) {
      if (ColorClass.shared.setValue(color).alpha < 1 && this._backgroundColor.alpha === 1) {
        warn(
          "Cannot set a transparent background on an opaque canvas. To enable transparency, set backgroundAlpha < 1 when initializing your Application.",
        );
      }
      this._backgroundColor.setValue(color);
    }
    get alpha() {
      return this._backgroundColor.alpha;
    }
    set alpha(alpha) {
      this._backgroundColor.setAlpha(alpha);
    }
    get colorRgba() {
      return this._backgroundColor.toArray();
    }
    destroy() {}
  };
  BackgroundSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "background",
    priority: 0,
  };
  BackgroundSystem.defaultOptions = { backgroundAlpha: 1, backgroundColor: 0, clearBeforeRender: true };
  BackgroundSystemExport = BackgroundSystem;
});
