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
    setGeometry(e, t) {
      this._renderer.geometry.bind(e, t.glProgram);
    }
    finishRenderPass() {}
    draw(e) {
      let renderer = this._renderer;
      let { geometry: r, shader: a, state: s, skipSync: o, topology: d, size: c, start: f, instanceCount: l } = e;
      renderer.shader.bind(a, o);
      renderer.geometry.bind(r, renderer.shader._activeProgram);
      if (s) {
        renderer.state.set(s);
      }
      renderer.geometry.draw(d, c, f, l ?? r.instanceCount);
    }
    destroy() {
      this._renderer = null;
    }
  };
  GlEncoderSystem.extension = { type: [ExtensionType.WebGLSystem], name: "encoder" };
});
