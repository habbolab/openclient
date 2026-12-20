var GpuColorMaskSystem;
var initGpuColorMaskSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuColorMaskSystem = class {
    static {
      __name(this, "GpuColorMaskSystem");
    }
    constructor(renderer) {
      this._colorMaskCache = 15;
      this._renderer = renderer;
    }
    setMask(colorMaskCache) {
      if (this._colorMaskCache !== colorMaskCache) {
        this._colorMaskCache = colorMaskCache;
        this._renderer.pipeline.setColorMask(colorMaskCache);
      }
    }
    destroy() {
      this._renderer = null;
      this._colorMaskCache = null;
    }
  };
  GpuColorMaskSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "colorMask" };
});
