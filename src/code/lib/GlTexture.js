var GlTexture;
var initGlTexture = __esm(() => {
  "use strict";

  initGlConst();
  GlTexture = class {
    static {
      __name(this, "GlTexture");
    }
    constructor(e) {
      this.target = GL_TARGETS.TEXTURE_2D;
      this._layerInitMask = 0;
      this.texture = e;
      this.width = -1;
      this.height = -1;
      this.type = GL_TYPES.UNSIGNED_BYTE;
      this.internalFormat = GL_FORMATS.RGBA;
      this.format = GL_FORMATS.RGBA;
      this.samplerType = 0;
    }
    destroy() {}
  };
});
