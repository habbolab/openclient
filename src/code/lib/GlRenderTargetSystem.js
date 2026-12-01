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
    constructor(e) {
      super(e);
      this.adaptor = new GlRenderTargetAdaptor();
      this.adaptor.init(e, this);
    }
    resetState() {
      this.adaptor.resetState();
    }
  };
  GlRenderTargetSystem.extension = { type: [ExtensionType.WebGLSystem], name: "renderTarget" };
});
