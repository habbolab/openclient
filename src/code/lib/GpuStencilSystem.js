var GpuStencilSystem;
var initGpuStencilSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuStencilSystem = class {
    static {
      __name(this, "GpuStencilSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
      renderer.renderTarget.onRenderTargetChange.add(this);
    }
    contextChange() {
      this._activeGpuRenderTarget = null;
    }
    onRenderTargetChange(activeRenderTarget) {
      let gpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(activeRenderTarget);
      this._activeRenderTarget = activeRenderTarget;
      this._activeGpuRenderTarget = gpuRenderTarget;
      this.setStencilMode(gpuRenderTarget.stencilMode, gpuRenderTarget.stencilReference);
    }
    setStencilMode(stencilMode, stencilReference) {
      let activeGpuRenderTarget =
        this._activeGpuRenderTarget ??
        (this._activeGpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(this._activeRenderTarget));
      activeGpuRenderTarget.stencilMode = stencilMode;
      activeGpuRenderTarget.stencilReference = stencilReference;
      let renderer = this._renderer;
      renderer.pipeline.setStencilMode(stencilMode);
      renderer.encoder.setStencilReference(stencilReference);
    }
    destroy() {
      this._renderer.renderTarget.onRenderTargetChange.remove(this);
      this._renderer = null;
      this._activeRenderTarget = null;
      this._activeGpuRenderTarget = null;
    }
  };
  GpuStencilSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "stencil" };
});
