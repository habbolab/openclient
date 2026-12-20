var GlStencilSystem;
var initGlStencilSystem = __esm(() => {
  "use strict";

  initExtensions();
  initGpuStencilModesToPixi();
  initStencilModes();
  GlStencilSystem = class {
    static {
      __name(this, "GlStencilSystem");
    }
    constructor(renderer) {
      this._stencilCache = { enabled: false, stencilReference: 0, stencilMode: STENCIL_MODES.NONE };
      this._renderer = renderer;
      renderer.renderTarget.onRenderTargetChange.add(this);
    }
    contextChange(gl) {
      this._gl = gl;
      this._comparisonFuncMapping = {
        always: gl.ALWAYS,
        never: gl.NEVER,
        equal: gl.EQUAL,
        "not-equal": gl.NOTEQUAL,
        less: gl.LESS,
        "less-equal": gl.LEQUAL,
        greater: gl.GREATER,
        "greater-equal": gl.GEQUAL,
      };
      this._stencilOpsMapping = {
        keep: gl.KEEP,
        zero: gl.ZERO,
        replace: gl.REPLACE,
        invert: gl.INVERT,
        "increment-clamp": gl.INCR,
        "decrement-clamp": gl.DECR,
        "increment-wrap": gl.INCR_WRAP,
        "decrement-wrap": gl.DECR_WRAP,
      };
      this._activeGpuRenderTarget = null;
      this.resetState();
    }
    onRenderTargetChange(activeRenderTarget) {
      if (this._activeRenderTarget === activeRenderTarget) return;
      this._activeRenderTarget = activeRenderTarget;
      let gpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(activeRenderTarget);
      this._activeGpuRenderTarget = gpuRenderTarget;
      this.setStencilMode(gpuRenderTarget.stencilMode, gpuRenderTarget.stencilReference);
    }
    resetState() {
      this._stencilCache.enabled = false;
      this._stencilCache.stencilMode = STENCIL_MODES.NONE;
      this._stencilCache.stencilReference = 0;
    }
    setStencilMode(stencilMode, stencilReference) {
      let activeGpuRenderTarget =
        this._activeGpuRenderTarget ??
        (this._activeGpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(this._activeRenderTarget));
      let gl = this._gl;
      let stencilModeState = GpuStencilModesToPixi[stencilMode];
      let stencilCache = this._stencilCache;
      activeGpuRenderTarget.stencilMode = stencilMode;
      activeGpuRenderTarget.stencilReference = stencilReference;
      if (stencilMode === STENCIL_MODES.DISABLED) {
        if (this._stencilCache.enabled) {
          this._stencilCache.enabled = false;
          gl.disable(gl.STENCIL_TEST);
        }
        return;
      }
      if (!this._stencilCache.enabled) {
        this._stencilCache.enabled = true;
        gl.enable(gl.STENCIL_TEST);
      }
      if (stencilMode !== stencilCache.stencilMode || stencilCache.stencilReference !== stencilReference) {
        stencilCache.stencilMode = stencilMode;
        stencilCache.stencilReference = stencilReference;
        gl.stencilFunc(this._comparisonFuncMapping[stencilModeState.stencilBack.compare], stencilReference, 255);
        gl.stencilOp(gl.KEEP, gl.KEEP, this._stencilOpsMapping[stencilModeState.stencilBack.passOp]);
      }
    }
    destroy() {
      this._renderer.renderTarget.onRenderTargetChange.remove(this);
      this._renderer = null;
      this._gl = null;
      this._activeRenderTarget = null;
      this._activeGpuRenderTarget = null;
    }
  };
  GlStencilSystem.extension = { type: [ExtensionType.WebGLSystem], name: "stencil" };
});
