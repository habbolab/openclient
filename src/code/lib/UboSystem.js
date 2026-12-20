var UboSystem;
var initUboSystem = __esm(() => {
  "use strict";

  initUnsafeEvalSupported();
  initBuffer();
  initBufferUsage();
  UboSystem = class {
    static {
      __name(this, "UboSystem");
    }
    constructor(adaptor) {
      this._syncFunctionHash = Object.create(null);
      this._adaptor = adaptor;
      this._systemCheck();
    }
    _systemCheck() {
      if (!unsafeEvalSupported())
        throw new Error(
          "Current environment does not allow unsafe-eval, please use pixi.js/unsafe-eval module to enable support.",
        );
    }
    ensureUniformGroup(e) {
      let uniformGroupData = this.getUniformGroupData(e);
      if (!e.buffer) {
        e.buffer = new PixiBuffer({
          data: new Float32Array(uniformGroupData.layout.size / 4),
          usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST,
        });
      }
    }
    getUniformGroupData(e) {
      return this._syncFunctionHash[e._signature] || this._initUniformGroup(e);
    }
    _initUniformGroup(e) {
      let signature = e._signature;
      let r = this._syncFunctionHash[signature];
      if (!r) {
        let a = Object.keys(e.uniformStructures).map((d) => e.uniformStructures[d]);
        let uboElements = this._adaptor.createUboElements(a);
        let o = this._generateUboSync(uboElements.uboElements);
        r = this._syncFunctionHash[signature] = { layout: uboElements, syncFunction: o };
      }
      return this._syncFunctionHash[signature];
    }
    _generateUboSync(e) {
      return this._adaptor.generateUboSync(e);
    }
    syncUniformGroup(e, t, r) {
      let uniformGroupData = this.getUniformGroupData(e);
      if (!e.buffer) {
        e.buffer = new PixiBuffer({
          data: new Float32Array(uniformGroupData.layout.size / 4),
          usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST,
        });
      }
      let s = null;
      if (!t) {
        t = e.buffer.data;
        s = e.buffer.dataInt32;
      }
      if (!r) {
        r = 0;
      }
      uniformGroupData.syncFunction(e.uniforms, t, s, r);
      return true;
    }
    updateUniformGroup(e) {
      if (e.isStatic && !e._dirtyId) return false;
      e._dirtyId = 0;
      let t = this.syncUniformGroup(e);
      e.buffer.update();
      return t;
    }
    destroy() {
      this._syncFunctionHash = null;
    }
  };
});
