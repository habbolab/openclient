var GlLimitsSystem;
var initGlLimitsSystem = __esm(() => {
  "use strict";

  initExtensions();
  initMaxIfStatementsInShader();
  GlLimitsSystem = class {
    static {
      __name(this, "GlLimitsSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    contextChange() {
      let e = this._renderer.gl;
      this.maxTextures = e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS);
      this.maxBatchableTextures = checkMaxIfStatementsInShader(this.maxTextures, e);
      let t = this._renderer.context.webGLVersion === 2;
      this.maxUniformBindings = t ? e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS) : 0;
    }
    destroy() {}
  };
  GlLimitsSystem.extension = { type: [ExtensionType.WebGLSystem], name: "limits" };
});
