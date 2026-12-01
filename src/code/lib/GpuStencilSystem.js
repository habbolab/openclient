var GpuStencilSystem;
var initGpuStencilSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuStencilSystem = class {
    static {
      __name(this, "GpuStencilSystem");
    }
    constructor(e) {
      this._renderer = e;
      e.renderTarget.onRenderTargetChange.add(this);
    }
    contextChange() {
      this._activeGpuRenderTarget = null;
    }
    onRenderTargetChange(e) {
      let t = this._renderer.renderTarget.getGpuRenderTarget(e);
      this._activeRenderTarget = e;
      this._activeGpuRenderTarget = t;
      this.setStencilMode(t.stencilMode, t.stencilReference);
    }
    setStencilMode(e, t) {
      let r =
        this._activeGpuRenderTarget ??
        (this._activeGpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(this._activeRenderTarget));
      r.stencilMode = e;
      r.stencilReference = t;
      let a = this._renderer;
      a.pipeline.setStencilMode(e);
      a.encoder.setStencilReference(t);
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
