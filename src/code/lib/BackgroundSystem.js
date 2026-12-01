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
      this._backgroundColor = new ___a(0);
      this.color = this._backgroundColor;
      this.alpha = 1;
    }
    init(e) {
      e = { ...BackgroundSystem.defaultOptions, ...e };
      this.clearBeforeRender = e.clearBeforeRender;
      this.color = e.background || e.backgroundColor || this._backgroundColor;
      this.alpha = e.backgroundAlpha;
      this._backgroundColor.setAlpha(e.backgroundAlpha);
    }
    get color() {
      return this._backgroundColor;
    }
    set color(e) {
      if (___a.shared.setValue(e).alpha < 1 && this._backgroundColor.alpha === 1) {
        warn(
          "Cannot set a transparent background on an opaque canvas. To enable transparency, set backgroundAlpha < 1 when initializing your Application.",
        );
      }
      this._backgroundColor.setValue(e);
    }
    get alpha() {
      return this._backgroundColor.alpha;
    }
    set alpha(e) {
      this._backgroundColor.setAlpha(e);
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
