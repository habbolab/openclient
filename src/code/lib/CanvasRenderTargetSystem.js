var CanvasRenderTargetSystem;
var initCanvasRenderTargetSystem = __esm(() => {
  "use strict";

  initExtensions();
  initRenderTargetSystem();
  initCanvasRenderTargetAdaptor();
  CanvasRenderTargetSystem = class extends RenderTargetSystem {
    static {
      __name(this, "CanvasRenderTargetSystem");
    }
    constructor(renderer) {
      super(renderer);
      this.adaptor = new CanvasRenderTargetAdaptor();
      this.adaptor.init(renderer, this);
    }
  };
  CanvasRenderTargetSystem.extension = { type: [ExtensionType.CanvasSystem], name: "renderTarget" };
});
