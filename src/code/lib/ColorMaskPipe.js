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
    push(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      let colorStack = this._colorStack;
      colorStack[this._colorStackIndex] = colorStack[this._colorStackIndex - 1] & e.mask;
      let o = this._colorStack[this._colorStackIndex];
      if (o !== this._currentColor) {
        this._currentColor = o;
        r.add({ renderPipeId: "colorMask", colorMask: o, canBundle: false });
      }
      this._colorStackIndex++;
    }
    pop(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      let colorStack = this._colorStack;
      this._colorStackIndex--;
      let o = colorStack[this._colorStackIndex - 1];
      if (o !== this._currentColor) {
        this._currentColor = o;
        r.add({ renderPipeId: "colorMask", colorMask: o, canBundle: false });
      }
    }
    execute(e) {
      this._renderer.colorMask.setMask(e.colorMask);
    }
    destroy() {
      this._renderer = null;
      this._colorStack = null;
    }
  };
  ColorMaskPipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "colorMask" };
});
