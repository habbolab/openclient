var GlColorMaskSystem;
var initGlColorMaskSystem = __esm(() => {
  "use strict";

  initExtensions();
  GlColorMaskSystem = class {
    static {
      __name(this, "GlColorMaskSystem");
    }
    constructor(renderer) {
      this._colorMaskCache = 15;
      this._renderer = renderer;
    }
    setMask(colorMaskCache) {
      if (this._colorMaskCache !== colorMaskCache) {
        this._colorMaskCache = colorMaskCache;
        this._renderer.gl.colorMask(
          !!(colorMaskCache & 8),
          !!(colorMaskCache & 4),
          !!(colorMaskCache & 2),
          !!(colorMaskCache & 1),
        );
      }
    }
  };
  GlColorMaskSystem.extension = { type: [ExtensionType.WebGLSystem], name: "colorMask" };
});
