var GpuMsaaTexture;
var InitGpuMsaaTexture = __esm(() => {
  "use strict";

  GpuMsaaTexture = class {
    static {
      __name(this, "GpuMsaaTexture");
    }
    constructor(renderer, options) {
      let { tileBased: extensions, transientAttachment: extensions2 } = renderer.device.extensions;
      this.transient = extensions || options.transient;
      let usage = GPUTextureUsage.RENDER_ATTACHMENT;
      if (this.transient && extensions2) {
        usage |= GPUTextureUsage.TRANSIENT_ATTACHMENT;
      }
      this.texture = renderer.gpu.device.createTexture({
        label: options.label,
        size: {
          width: options.pixelWidth,
          height: options.pixelHeight,
          depthOrArrayLayers: options.depthOrArrayLayers,
        },
        format: options.format,
        sampleCount: 4,
        mipLevelCount: 1,
        usage,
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
