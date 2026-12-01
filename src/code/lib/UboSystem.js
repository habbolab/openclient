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
    constructor(e) {
      this._syncFunctionHash = Object.create(null);
      this._adaptor = e;
      this._systemCheck();
    }
    _systemCheck() {
      if (!unsafeEvalSupported())
        throw new Error(
          "Current environment does not allow unsafe-eval, please use pixi.js/unsafe-eval module to enable support.",
        );
    }
    ensureUniformGroup(e) {
      let t = this.getUniformGroupData(e);
      if (!e.buffer) {
        e.buffer = new PixiBuffer({
          data: new Float32Array(t.layout.size / 4),
          usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST,
        });
      }
    }
    getUniformGroupData(e) {
      return this._syncFunctionHash[e._signature] || this._initUniformGroup(e);
    }
    _initUniformGroup(e) {
      let t = e._signature;
      let r = this._syncFunctionHash[t];
      if (!r) {
        let a = Object.keys(e.uniformStructures).map((d) => e.uniformStructures[d]);
        let s = this._adaptor.createUboElements(a);
        let o = this._generateUboSync(s.uboElements);
        r = this._syncFunctionHash[t] = { layout: s, syncFunction: o };
      }
      return this._syncFunctionHash[t];
    }
    _generateUboSync(e) {
      return this._adaptor.generateUboSync(e);
    }
    syncUniformGroup(e, t, r) {
      let a = this.getUniformGroupData(e);
      if (!e.buffer) {
        e.buffer = new PixiBuffer({
          data: new Float32Array(a.layout.size / 4),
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
      a.syncFunction(e.uniforms, t, s, r);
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
