var CustomRenderPipe;
var initCustomRenderPipe = __esm(() => {
  "use strict";

  initExtensions();
  CustomRenderPipe = class {
    static {
      __name(this, "CustomRenderPipe");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    updateRenderable() {}
    destroyRenderable() {}
    validateRenderable() {
      return false;
    }
    addRenderable(e, t) {
      this._renderer.renderPipes.batch.break(t);
      t.add(e);
    }
    execute(e) {
      if (e.isRenderable) {
        e.render(this._renderer);
      }
    }
    destroy() {
      this._renderer = null;
    }
  };
  CustomRenderPipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "customRender",
  };
});
