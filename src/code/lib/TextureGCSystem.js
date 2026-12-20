var TextureGCSystem;
var TextureGCSystemExport;
var initTextureGCSystem = __esm(() => {
  "use strict";

  initExtensions();
  initDeprecation();
  TextureGCSystem = class TextureGCSystem {
    static {
      __name(this, "_TextureGCSystem");
    }
    get count() {
      return this._renderer.tick;
    }
    get checkCount() {
      return this._checkCount;
    }
    set checkCount(checkCount) {
      deprecation("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead.");
      this._checkCount = checkCount;
    }
    get maxIdle() {
      return (this._renderer.gc.maxUnusedTime / 1e3) * 60;
    }
    set maxIdle(maxIdle) {
      deprecation("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead.");
      this._renderer.gc.maxUnusedTime = (maxIdle / 60) * 1e3;
    }
    get checkCountMax() {
      return Math.floor(this._renderer.gc._frequency / 1e3);
    }
    set checkCountMax(checkCountMax) {
      deprecation("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead.");
    }
    get active() {
      return this._renderer.gc.enabled;
    }
    set active(active) {
      deprecation("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead.");
      this._renderer.gc.enabled = active;
    }
    constructor(renderer) {
      this._renderer = renderer;
      this._checkCount = 0;
    }
    init(options) {
      if (options.textureGCActive !== TextureGCSystem.defaultOptions.textureGCActive) {
        this.active = options.textureGCActive;
      }
      if (options.textureGCMaxIdle !== TextureGCSystem.defaultOptions.textureGCMaxIdle) {
        this.maxIdle = options.textureGCMaxIdle;
      }
      if (options.textureGCCheckCountMax !== TextureGCSystem.defaultOptions.textureGCCheckCountMax) {
        this.checkCountMax = options.textureGCCheckCountMax;
      }
    }
    run() {
      deprecation("8.15.0", "TextureGCSystem.run is deprecated, please use the GCSystem instead.");
      this._renderer.gc.run();
    }
    destroy() {
      this._renderer = null;
    }
  };
  TextureGCSystem.extension = { type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem], name: "textureGC" };
  TextureGCSystem.defaultOptions = {
    textureGCActive: true,
    textureGCAMaxIdle: null,
    textureGCMaxIdle: 3600,
    textureGCCheckCountMax: 600,
  };
  TextureGCSystemExport = TextureGCSystem;
});
