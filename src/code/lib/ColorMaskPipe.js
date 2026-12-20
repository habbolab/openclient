var ColorMaskPipe;
var initColorMaskPipe = __esm(() => {
  "use strict";

  initExtensions();
  ColorMaskPipe = class {
    static {
      __name(this, "ColorMaskPipe");
    }
    constructor(renderer) {
      this._colorStack = [];
      this._colorStackIndex = 0;
      this._currentColor = 0;
      this._renderer = renderer;
    }
    buildStart() {
      this._colorStack[0] = 15;
      this._colorStackIndex = 1;
      this._currentColor = 15;
    }
    push(effect, container, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      let colorStack = this._colorStack;
      colorStack[this._colorStackIndex] = colorStack[this._colorStackIndex - 1] & effect.mask;
      let nextColor = this._colorStack[this._colorStackIndex];
      if (nextColor !== this._currentColor) {
        this._currentColor = nextColor;
        instructionSet.add({ renderPipeId: "colorMask", colorMask: nextColor, canBundle: false });
      }
      this._colorStackIndex++;
    }
    pop(effect, container, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      let colorStack = this._colorStack;
      this._colorStackIndex--;
      let nextColor = colorStack[this._colorStackIndex - 1];
      if (nextColor !== this._currentColor) {
        this._currentColor = nextColor;
        instructionSet.add({ renderPipeId: "colorMask", colorMask: nextColor, canBundle: false });
      }
    }
    execute(instruction) {
      this._renderer.colorMask.setMask(instruction.colorMask);
    }
    destroy() {
      this._renderer = null;
      this._colorStack = null;
    }
  };
  ColorMaskPipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "colorMask" };
});
