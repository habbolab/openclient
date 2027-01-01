var GpuRenderTarget;
var initGpuRenderTarget = __esm(() => {
  "use strict";

  initStencilModes();
  GpuRenderTarget = class {
    static {
      __name(this, "GpuRenderTarget");
    }
    constructor() {
      this.contexts = [];
      this.canvasTextures = [];
      this.canvasMsaaTextures = [];
      this.transient = false;
      this.msaaSamples = 1;
      this.msaaBackTextures = [];
      this.stencilMode = STENCIL_MODES.DISABLED;
      this.stencilReference = 0;
      this.maskStackIndex = 0;
    }
  };
});
