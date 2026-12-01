var GlEncoderSystem;
var initGlEncoderSystem = __esm(() => {
  "use strict";

  initExtensions();
  GlEncoderSystem = class {
    static {
      __name(this, "GlEncoderSystem");
    }
    constructor(e) {
      this.commandFinished = Promise.resolve();
      this._renderer = e;
    }
    setGeometry(e, t) {
      this._renderer.geometry.bind(e, t.glProgram);
    }
    finishRenderPass() {}
    draw(e) {
      let t = this._renderer;
      let { geometry: r, shader: a, state: s, skipSync: o, topology: d, size: c, start: f, instanceCount: l } = e;
      t.shader.bind(a, o);
      t.geometry.bind(r, t.shader._activeProgram);
      if (s) {
        t.state.set(s);
      }
      t.geometry.draw(d, c, f, l ?? r.instanceCount);
    }
    destroy() {
      this._renderer = null;
    }
  };
  GlEncoderSystem.extension = { type: [ExtensionType.WebGLSystem], name: "encoder" };
});
