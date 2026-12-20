var GlUniformGroupSystem;
var initGlUniformGroupSystem = __esm(() => {
  "use strict";

  initExtensions();
  initGenerateUniformsSync();
  GlUniformGroupSystem = class {
    static {
      __name(this, "GlUniformGroupSystem");
    }
    constructor(renderer) {
      this._cache = {};
      this._uniformGroupSyncHash = {};
      this._renderer = renderer;
      this.gl = null;
      this._cache = {};
    }
    contextChange(e) {
      this.gl = e;
    }
    updateUniformGroup(e, t, r) {
      let a = this._renderer.shader._getProgramData(t);
      if (!e.isStatic || e._dirtyId !== a.uniformDirtyGroups[e.uid]) {
        a.uniformDirtyGroups[e.uid] = e._dirtyId;
        this._getUniformSyncFunction(e, t)(a.uniformData, e.uniforms, this._renderer, r);
      }
    }
    _getUniformSyncFunction(e, t) {
      return this._uniformGroupSyncHash[e._signature]?.[t._key] || this._createUniformSyncFunction(e, t);
    }
    _createUniformSyncFunction(e, t) {
      let r = this._uniformGroupSyncHash[e._signature] || (this._uniformGroupSyncHash[e._signature] = {});
      let a = this._getSignature(e, t._uniformData, "u");
      if (!this._cache[a]) {
        this._cache[a] = this._generateUniformsSync(e, t._uniformData);
      }
      r[t._key] = this._cache[a];
      return r[t._key];
    }
    _generateUniformsSync(e, t) {
      return generateUniformsSync(e, t);
    }
    _getSignature(e, t, r) {
      let uniforms = e.uniforms;
      let s = [`${r}-`];
      for (let o in uniforms) {
        s.push(o);
        if (t[o]) {
          s.push(t[o].type);
        }
      }
      return s.join("-");
    }
    destroy() {
      this._renderer = null;
      this._cache = null;
    }
  };
  GlUniformGroupSystem.extension = { type: [ExtensionType.WebGLSystem], name: "uniformGroup" };
});
