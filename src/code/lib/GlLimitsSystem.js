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
      let gl = this._renderer.gl;
      this.maxTextures = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);
      this.maxBatchableTextures = checkMaxIfStatementsInShader(this.maxTextures, gl);
      let isWebGL2 = this._renderer.context.webGLVersion === 2;
      this.maxUniformBindings = isWebGL2 ? gl.getParameter(gl.MAX_UNIFORM_BUFFER_BINDINGS) : 0;
      this.minUniformBufferOffsetAlignment = isWebGL2 ? gl.getParameter(gl.UNIFORM_BUFFER_OFFSET_ALIGNMENT) : 0;
    }
    destroy() {}
  };
  GlLimitsSystem.extension = { type: [ExtensionType.WebGLSystem], name: "limits" };
});
