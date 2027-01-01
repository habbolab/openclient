var GraphicsPipe;
var initGraphicsPipe = __esm(() => {
  "use strict";

  initExtensions();
  __kot();
  initBatchableGraphics();
  GraphicsPipe = class extends AbstractGraphicsPipe {
    static {
      __name(this, "GraphicsPipe");
    }
    constructor(e, t) {
      super(e, t, "graphics");
      this._batchableClass = BatchableGraphics;
    }
    get _contextSystem() {
      return this.renderer.graphicsContext;
    }
  };
  GraphicsPipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "graphics" };
});
