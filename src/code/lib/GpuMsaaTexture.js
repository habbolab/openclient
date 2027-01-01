var GpuMsaaTexture;
var __mQe = __esm(() => {
  "use strict";

  GpuMsaaTexture = class {
    static {
      __name(this, "GpuMsaaTexture");
    }
    constructor(e, t) {
      let { tileBased: extensions, transientAttachment: extensions2 } = e.device.extensions;
      this.transient = extensions || t.transient;
      let n = GPUTextureUsage.RENDER_ATTACHMENT;
      if (this.transient && extensions2) {
        n |= GPUTextureUsage.TRANSIENT_ATTACHMENT;
      }
      this.texture = e.gpu.device.createTexture({
        label: t.label,
        size: { width: t.pixelWidth, height: t.pixelHeight, depthOrArrayLayers: t.depthOrArrayLayers },
        format: t.format,
        sampleCount: 4,
        mipLevelCount: 1,
        usage: n,
      });
      this.view = this.texture.createView();
    }
    destroy() {
      this.texture.destroy();
      this.texture = null;
      this.view = null;
    }
  };
});
