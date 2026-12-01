var GlColorMaskSystem;
var initGlColorMaskSystem = __esm(() => {
  "use strict";

  initExtensions();
  GlColorMaskSystem = class {
    static {
      __name(this, "GlColorMaskSystem");
    }
    constructor(e) {
      this._colorMaskCache = 15;
      this._renderer = e;
    }
    setMask(e) {
      if (this._colorMaskCache !== e) {
        this._colorMaskCache = e;
        this._renderer.gl.colorMask(!!(e & 8), !!(e & 4), !!(e & 2), !!(e & 1));
      }
    }
  };
  GlColorMaskSystem.extension = { type: [ExtensionType.WebGLSystem], name: "colorMask" };
});
