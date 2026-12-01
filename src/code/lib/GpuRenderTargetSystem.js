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
    constructor(e) {
      super(e);
      this.adaptor = new GpuRenderTargetAdaptor();
      this.adaptor.init(e, this);
    }
  };
  GpuRenderTargetSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "renderTarget" };
});
