var GlRenderTarget;
var initGlRenderTarget = __esm(() => {
  "use strict";

  initStencilModes();
  GlRenderTarget = class {
    static {
      __name(this, "GlRenderTarget");
    }
    constructor() {
      this.width = -1;
      this.height = -1;
      this.msaa = false;
      this._attachedMipLevel = 0;
      this._attachedLayer = 0;
      this._drawBuffersMask = -1;
      this._attachedDepthStencilRenderBuffer = null;
      this.stencilMode = STENCIL_MODES.DISABLED;
      this.stencilReference = 0;
      this.maskStackIndex = 0;
    }
  };
});
