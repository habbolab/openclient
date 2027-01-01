var GraphicsPipe;
var initGraphicsPipe = __esm(() => {
  "use strict";

  initExtensions();
  initGraphicsGpuData();
  initBatchableGraphics();
  GraphicsPipe = class extends AbstractGraphicsPipe {
    static {
      __name(this, "GraphicsPipe");
    }
    constructor(renderer, adaptor) {
      super(renderer, adaptor, "graphics");
      this._batchableClass = BatchableGraphics;
    }
    get _contextSystem() {
      return this.renderer.graphicsContext;
    }
  };
  GraphicsPipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "graphics" };
});
