var GpuColorMaskSystem;
var initGpuColorMaskSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuColorMaskSystem = class {
    static {
      __name(this, "GpuColorMaskSystem");
    }
    constructor(e) {
      this._colorMaskCache = 15;
      this._renderer = e;
    }
    setMask(e) {
      if (this._colorMaskCache !== e) {
        this._colorMaskCache = e;
        this._renderer.pipeline.setColorMask(e);
      }
    }
    destroy() {
      this._renderer = null;
      this._colorMaskCache = null;
    }
  };
  GpuColorMaskSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "colorMask" };
});
