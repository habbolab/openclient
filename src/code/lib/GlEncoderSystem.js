var GlEncoderSystem;
var initGlEncoderSystem = __esm(() => {
  "use strict";

  initExtensions();
  GlEncoderSystem = class {
    static {
      __name(this, "GlEncoderSystem");
    }
    constructor(renderer) {
      this.commandFinished = Promise.resolve();
      this._renderer = renderer;
    }
    setGeometry(geometry, shader) {
      this._renderer.geometry.bind(geometry, shader.glProgram);
    }
    finishRenderPass() {}
    draw(options) {
      let renderer = this._renderer;
      let { geometry, shader, state, skipSync, topology, size, start, instanceCount } = options;
      renderer.shader.bind(shader, skipSync);
      renderer.geometry.bind(geometry, renderer.shader._activeProgram);
      if (state) {
        renderer.state.set(state);
      }
      renderer.geometry.draw(topology, size, start, instanceCount ?? geometry.instanceCount);
    }
    destroy() {
      this._renderer = null;
    }
  };
  GlEncoderSystem.extension = { type: [ExtensionType.WebGLSystem], name: "encoder" };
});
