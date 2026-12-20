var CanvasColorMaskPipe;
var initCanvasColorMaskPipe = __esm(() => {
  "use strict";

  initExtensions();
  CanvasColorMaskPipe = class {
    static {
      __name(this, "CanvasColorMaskPipe");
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
    push(colorMaskEffect, container, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      let colorStack = this._colorStack;
      colorStack[this._colorStackIndex] = colorStack[this._colorStackIndex - 1] & colorMaskEffect.mask;
      let nextColor = this._colorStack[this._colorStackIndex];
      if (nextColor !== this._currentColor) {
        this._currentColor = nextColor;
        instructionSet.add({ renderPipeId: "colorMask", colorMask: nextColor, canBundle: false });
      }
      this._colorStackIndex++;
    }
    pop(colorMaskEffect, container, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      let colorStack = this._colorStack;
      this._colorStackIndex--;
      let nextColor = colorStack[this._colorStackIndex - 1];
      if (nextColor !== this._currentColor) {
        this._currentColor = nextColor;
        instructionSet.add({ renderPipeId: "colorMask", colorMask: nextColor, canBundle: false });
      }
    }
    execute(instruction) {}
    destroy() {
      this._renderer = null;
      this._colorStack = null;
    }
  };
  CanvasColorMaskPipe.extension = { type: [ExtensionType.CanvasPipes], name: "colorMask" };
});
