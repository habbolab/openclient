var GpuRenderTargetSystem;
var initGpuRenderTargetSystem = __esm(() => {
  "use strict";

  initExtensions();
  initRenderTargetSystem();
  initGpuRenderTargetAdaptor();
  GpuRenderTargetSystem = class extends RenderTargetSystem {
    static {
      __name(this, "GpuRenderTargetSystem");
    }
    constructor(renderer) {
      super(renderer);
      this.adaptor = new GpuRenderTargetAdaptor();
      this.adaptor.init(renderer, this);
    }
  };
  GpuRenderTargetSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "renderTarget" };
});
