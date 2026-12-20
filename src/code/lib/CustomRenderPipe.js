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
    addRenderable(renderable, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add(renderable);
    }
    execute(renderable) {
      if (renderable.isRenderable) {
        renderable.render(this._renderer);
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
