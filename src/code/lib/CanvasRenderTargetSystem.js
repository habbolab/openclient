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
    constructor(e) {
      super(e);
      this.adaptor = new CanvasRenderTargetAdaptor();
      this.adaptor.init(e, this);
    }
  };
  CanvasRenderTargetSystem.extension = { type: [ExtensionType.CanvasSystem], name: "renderTarget" };
});
