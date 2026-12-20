var GlRenderTargetSystem;
var initGlRenderTargetSystem = __esm(() => {
  "use strict";

  initExtensions();
  initRenderTargetSystem();
  initGlRenderTargetAdaptor();
  GlRenderTargetSystem = class extends RenderTargetSystem {
    static {
      __name(this, "GlRenderTargetSystem");
    }
    constructor(renderer) {
      super(renderer);
      this.adaptor = new GlRenderTargetAdaptor();
      this.adaptor.init(renderer, this);
    }
    resetState() {
      this.adaptor.resetState();
    }
  };
  GlRenderTargetSystem.extension = { type: [ExtensionType.WebGLSystem], name: "renderTarget" };
});
