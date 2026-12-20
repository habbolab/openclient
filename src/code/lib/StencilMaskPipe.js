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
    constructor(renderer) {
      this._maskHash = new WeakMap();
      this._renderer = renderer;
    }
    push(e, t, r) {
      let a = e;
      let renderer = this._renderer;
      renderer.renderPipes.batch.break(r);
      renderer.renderPipes.blendMode.setBlendMode(a.mask, "none", r);
      r.add({
        renderPipeId: "stencilMask",
        action: "pushMaskBegin",
        mask: e,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
      let mask = a.mask;
      mask.includeInBuild = true;
      if (!this._maskHash.has(a)) {
        this._maskHash.set(a, { instructionsStart: 0, instructionsLength: 0 });
      }
      let d = this._maskHash.get(a);
      d.instructionsStart = r.instructionSize;
      mask.collectRenderables(r, renderer, null);
      mask.includeInBuild = false;
      renderer.renderPipes.batch.break(r);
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
      let renderer = this._renderer;
      renderer.renderPipes.batch.break(r);
      renderer.renderPipes.blendMode.setBlendMode(a.mask, "none", r);
      r.add({ renderPipeId: "stencilMask", action: "popMaskBegin", inverse: t._maskOptions.inverse, canBundle: false });
      let o = this._maskHash.get(e);
      for (let i = 0; i < o.instructionsLength; i++)
        r.instructions[r.instructionSize++] = r.instructions[o.instructionsStart++];
      r.add({ renderPipeId: "stencilMask", action: "popMaskEnd", canBundle: false });
    }
    execute(e) {
      let renderer = this._renderer;
      let gpuRenderTarget = renderer.renderTarget.getGpuRenderTarget(renderer.renderTarget.renderTarget);
      let s = gpuRenderTarget.maskStackIndex;
      if (e.action === "pushMaskBegin") {
        renderer.renderTarget.ensureDepthStencil();
        renderer.stencil.setStencilMode(STENCIL_MODES.RENDERING_MASK_ADD, s);
        s++;
        renderer.colorMask.setMask(0);
      } else {
        if (e.action === "pushMaskEnd") {
          if (e.inverse) {
            renderer.stencil.setStencilMode(STENCIL_MODES.INVERSE_MASK_ACTIVE, s);
          } else {
            renderer.stencil.setStencilMode(STENCIL_MODES.MASK_ACTIVE, s);
          }
          renderer.colorMask.setMask(15);
        } else {
          if (e.action === "popMaskBegin") {
            renderer.colorMask.setMask(0);
            if (s !== 0) {
              renderer.stencil.setStencilMode(STENCIL_MODES.RENDERING_MASK_REMOVE, s);
            } else {
              renderer.renderTarget.clear(null, Clear.STENCIL);
              renderer.stencil.setStencilMode(STENCIL_MODES.DISABLED, s);
            }
            s--;
          } else {
            if (e.action === "popMaskEnd") {
              if (e.inverse) {
                renderer.stencil.setStencilMode(STENCIL_MODES.INVERSE_MASK_ACTIVE, s);
              } else {
                renderer.stencil.setStencilMode(STENCIL_MODES.MASK_ACTIVE, s);
              }
              renderer.colorMask.setMask(15);
            }
          }
        }
      }
      gpuRenderTarget.maskStackIndex = s;
    }
    destroy() {
      this._renderer = null;
      this._maskHash = null;
    }
  };
  StencilMaskPipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "stencilMask" };
});
