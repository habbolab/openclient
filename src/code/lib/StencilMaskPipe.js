var StencilMaskPipe;
var initStencilMaskPipe = __esm(() => {
  "use strict";

  initExtensions();
  initClear();
  initStencilModes();
  StencilMaskPipe = class {
    static {
      __name(this, "StencilMaskPipe");
    }
    constructor(e) {
      this._maskHash = new WeakMap();
      this._renderer = e;
    }
    push(e, t, r) {
      let a = e;
      let s = this._renderer;
      s.renderPipes.batch.break(r);
      s.renderPipes.blendMode.setBlendMode(a.mask, "none", r);
      r.add({
        renderPipeId: "stencilMask",
        action: "pushMaskBegin",
        mask: e,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
      let o = a.mask;
      o.includeInBuild = true;
      if (!this._maskHash.has(a)) {
        this._maskHash.set(a, { instructionsStart: 0, instructionsLength: 0 });
      }
      let d = this._maskHash.get(a);
      d.instructionsStart = r.instructionSize;
      o.collectRenderables(r, s, null);
      o.includeInBuild = false;
      s.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "stencilMask",
        action: "pushMaskEnd",
        mask: e,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
      let c = r.instructionSize - d.instructionsStart - 1;
      d.instructionsLength = c;
    }
    pop(e, t, r) {
      let a = e;
      let s = this._renderer;
      s.renderPipes.batch.break(r);
      s.renderPipes.blendMode.setBlendMode(a.mask, "none", r);
      r.add({ renderPipeId: "stencilMask", action: "popMaskBegin", inverse: t._maskOptions.inverse, canBundle: false });
      let o = this._maskHash.get(e);
      for (let d = 0; d < o.instructionsLength; d++)
        r.instructions[r.instructionSize++] = r.instructions[o.instructionsStart++];
      r.add({ renderPipeId: "stencilMask", action: "popMaskEnd", canBundle: false });
    }
    execute(e) {
      let r = this._renderer;
      let a = r.renderTarget.getGpuRenderTarget(r.renderTarget.renderTarget);
      let s = a.maskStackIndex;
      if (e.action === "pushMaskBegin") {
        r.renderTarget.ensureDepthStencil();
        r.stencil.setStencilMode(STENCIL_MODES.RENDERING_MASK_ADD, s);
        s++;
        r.colorMask.setMask(0);
      } else {
        if (e.action === "pushMaskEnd") {
          if (e.inverse) {
            r.stencil.setStencilMode(STENCIL_MODES.INVERSE_MASK_ACTIVE, s);
          } else {
            r.stencil.setStencilMode(STENCIL_MODES.MASK_ACTIVE, s);
          }
          r.colorMask.setMask(15);
        } else {
          if (e.action === "popMaskBegin") {
            r.colorMask.setMask(0);
            if (s !== 0) {
              r.stencil.setStencilMode(STENCIL_MODES.RENDERING_MASK_REMOVE, s);
            } else {
              r.renderTarget.clear(null, Clear.STENCIL);
              r.stencil.setStencilMode(STENCIL_MODES.DISABLED, s);
            }
            s--;
          } else {
            if (e.action === "popMaskEnd") {
              if (e.inverse) {
                r.stencil.setStencilMode(STENCIL_MODES.INVERSE_MASK_ACTIVE, s);
              } else {
                r.stencil.setStencilMode(STENCIL_MODES.MASK_ACTIVE, s);
              }
              r.colorMask.setMask(15);
            }
          }
        }
      }
      a.maskStackIndex = s;
    }
    destroy() {
      this._renderer = null;
      this._maskHash = null;
    }
  };
  StencilMaskPipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "stencilMask" };
});
