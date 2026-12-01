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
    constructor(e) {
      this._stencilCache = { enabled: false, stencilReference: 0, stencilMode: STENCIL_MODES.NONE };
      this._renderer = e;
      e.renderTarget.onRenderTargetChange.add(this);
    }
    contextChange(e) {
      this._gl = e;
      this._comparisonFuncMapping = {
        always: e.ALWAYS,
        never: e.NEVER,
        equal: e.EQUAL,
        "not-equal": e.NOTEQUAL,
        less: e.LESS,
        "less-equal": e.LEQUAL,
        greater: e.GREATER,
        "greater-equal": e.GEQUAL,
      };
      this._stencilOpsMapping = {
        keep: e.KEEP,
        zero: e.ZERO,
        replace: e.REPLACE,
        invert: e.INVERT,
        "increment-clamp": e.INCR,
        "decrement-clamp": e.DECR,
        "increment-wrap": e.INCR_WRAP,
        "decrement-wrap": e.DECR_WRAP,
      };
      this._activeGpuRenderTarget = null;
      this.resetState();
    }
    onRenderTargetChange(e) {
      if (this._activeRenderTarget === e) return;
      this._activeRenderTarget = e;
      let t = this._renderer.renderTarget.getGpuRenderTarget(e);
      this._activeGpuRenderTarget = t;
      this.setStencilMode(t.stencilMode, t.stencilReference);
    }
    resetState() {
      this._stencilCache.enabled = false;
      this._stencilCache.stencilMode = STENCIL_MODES.NONE;
      this._stencilCache.stencilReference = 0;
    }
    setStencilMode(e, t) {
      let r =
        this._activeGpuRenderTarget ??
        (this._activeGpuRenderTarget = this._renderer.renderTarget.getGpuRenderTarget(this._activeRenderTarget));
      let a = this._gl;
      let s = GpuStencilModesToPixi[e];
      let o = this._stencilCache;
      r.stencilMode = e;
      r.stencilReference = t;
      if (e === STENCIL_MODES.DISABLED) {
        if (this._stencilCache.enabled) {
          this._stencilCache.enabled = false;
          a.disable(a.STENCIL_TEST);
        }
        return;
      }
      if (!this._stencilCache.enabled) {
        this._stencilCache.enabled = true;
        a.enable(a.STENCIL_TEST);
      }
      if (e !== o.stencilMode || o.stencilReference !== t) {
        o.stencilMode = e;
        o.stencilReference = t;
        a.stencilFunc(this._comparisonFuncMapping[s.stencilBack.compare], t, 255);
        a.stencilOp(a.KEEP, a.KEEP, this._stencilOpsMapping[s.stencilBack.passOp]);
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
