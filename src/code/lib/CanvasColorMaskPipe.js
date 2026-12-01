var CanvasColorMaskPipe;
var initCanvasColorMaskPipe = __esm(() => {
  "use strict";

  initExtensions();
  CanvasColorMaskPipe = class {
    static {
      __name(this, "CanvasColorMaskPipe");
    }
    constructor(e) {
      this._colorStack = [];
      this._colorStackIndex = 0;
      this._currentColor = 0;
      this._renderer = e;
    }
    buildStart() {
      this._colorStack[0] = 15;
      this._colorStackIndex = 1;
      this._currentColor = 15;
    }
    push(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      let a = this._colorStack;
      a[this._colorStackIndex] = a[this._colorStackIndex - 1] & e.mask;
      let s = this._colorStack[this._colorStackIndex];
      if (s !== this._currentColor) {
        this._currentColor = s;
        r.add({ renderPipeId: "colorMask", colorMask: s, canBundle: false });
      }
      this._colorStackIndex++;
    }
    pop(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      let a = this._colorStack;
      this._colorStackIndex--;
      let s = a[this._colorStackIndex - 1];
      if (s !== this._currentColor) {
        this._currentColor = s;
        r.add({ renderPipeId: "colorMask", colorMask: s, canBundle: false });
      }
    }
    execute(e) {}
    destroy() {
      this._renderer = null;
      this._colorStack = null;
    }
  };
  CanvasColorMaskPipe.extension = { type: [ExtensionType.CanvasPipes], name: "colorMask" };
});
