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
    push(effect, container, instructionSet) {
      let stencilMask = effect;
      let renderer = this._renderer;
      renderer.renderPipes.batch.break(instructionSet);
      renderer.renderPipes.blendMode.setBlendMode(stencilMask.mask, "none", instructionSet);
      instructionSet.add({
        renderPipeId: "stencilMask",
        action: "pushMaskBegin",
        mask: effect,
        inverse: container._maskOptions.inverse,
        canBundle: false,
      });
      let mask = stencilMask.mask;
      mask.includeInBuild = true;
      if (!this._maskHash.has(stencilMask)) {
        this._maskHash.set(stencilMask, { instructionsStart: 0, instructionsLength: 0 });
      }
      let maskData = this._maskHash.get(stencilMask);
      maskData.instructionsStart = instructionSet.instructionSize;
      mask.collectRenderables(instructionSet, renderer, null);
      mask.includeInBuild = false;
      renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({
        renderPipeId: "stencilMask",
        action: "pushMaskEnd",
        mask: effect,
        inverse: container._maskOptions.inverse,
        canBundle: false,
      });
      let instructionsLength = instructionSet.instructionSize - maskData.instructionsStart - 1;
      maskData.instructionsLength = instructionsLength;
    }
    pop(effect, container, instructionSet) {
      let stencilMask = effect;
      let renderer = this._renderer;
      renderer.renderPipes.batch.break(instructionSet);
      renderer.renderPipes.blendMode.setBlendMode(stencilMask.mask, "none", instructionSet);
      instructionSet.add({
        renderPipeId: "stencilMask",
        action: "popMaskBegin",
        inverse: container._maskOptions.inverse,
        canBundle: false,
      });
      let maskData = this._maskHash.get(effect);
      for (let i = 0; i < maskData.instructionsLength; i++)
        instructionSet.instructions[instructionSet.instructionSize++] =
          instructionSet.instructions[maskData.instructionsStart++];
      instructionSet.add({ renderPipeId: "stencilMask", action: "popMaskEnd", canBundle: false });
    }
    execute(instruction) {
      let renderer = this._renderer;
      let gpuRenderTarget = renderer.renderTarget.getGpuRenderTarget(renderer.renderTarget.renderTarget);
      let maskStackIndex = gpuRenderTarget.maskStackIndex;
      if (instruction.action === "pushMaskBegin") {
        renderer.renderTarget.ensureDepthStencil();
        renderer.stencil.setStencilMode(STENCIL_MODES.RENDERING_MASK_ADD, maskStackIndex);
        maskStackIndex++;
        renderer.colorMask.setMask(0);
      } else {
        if (instruction.action === "pushMaskEnd") {
          if (instruction.inverse) {
            renderer.stencil.setStencilMode(STENCIL_MODES.INVERSE_MASK_ACTIVE, maskStackIndex);
          } else {
            renderer.stencil.setStencilMode(STENCIL_MODES.MASK_ACTIVE, maskStackIndex);
          }
          renderer.colorMask.setMask(15);
        } else {
          if (instruction.action === "popMaskBegin") {
            renderer.colorMask.setMask(0);
            if (maskStackIndex !== 0) {
              renderer.stencil.setStencilMode(STENCIL_MODES.RENDERING_MASK_REMOVE, maskStackIndex);
            } else {
              renderer.renderTarget.clear(null, Clear.STENCIL);
              renderer.stencil.setStencilMode(STENCIL_MODES.DISABLED, maskStackIndex);
            }
            maskStackIndex--;
          } else {
            if (instruction.action === "popMaskEnd") {
              if (instruction.inverse) {
                renderer.stencil.setStencilMode(STENCIL_MODES.INVERSE_MASK_ACTIVE, maskStackIndex);
              } else {
                renderer.stencil.setStencilMode(STENCIL_MODES.MASK_ACTIVE, maskStackIndex);
              }
              renderer.colorMask.setMask(15);
            }
          }
        }
      }
      gpuRenderTarget.maskStackIndex = maskStackIndex;
    }
    destroy() {
      this._renderer = null;
      this._maskHash = null;
    }
  };
  StencilMaskPipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "stencilMask" };
});
