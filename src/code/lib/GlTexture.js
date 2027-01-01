var GlTexture;
var initGlTexture = __esm(() => {
  "use strict";

  initGlConst();
  GlTexture = class {
    static {
      __name(this, "GlTexture");
    }
    constructor(texture) {
      this.target = GL_TARGETS.TEXTURE_2D;
      this._layerInitMask = 0;
      this.msaaRenderBuffer = null;
      this.msaaWidth = -1;
      this.msaaHeight = -1;
      this.texture = texture;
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
