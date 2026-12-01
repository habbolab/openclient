var defaultSyncData;
var GlShaderSystem;
var initGlShaderSystem = __esm(() => {
  "use strict";

  initExtensions();
  initGenerateShaderSyncCode();
  initGenerateProgram();
  defaultSyncData = { textureCount: 0, blockIndex: 0 };
  GlShaderSystem = class {
    static {
      __name(this, "GlShaderSystem");
    }
    constructor(e) {
      this._activeProgram = null;
      this._programDataHash = Object.create(null);
      this._shaderSyncFunctions = Object.create(null);
      this._renderer = e;
    }
    contextChange(e) {
      this._gl = e;
      this._programDataHash = Object.create(null);
      this._shaderSyncFunctions = Object.create(null);
      this._activeProgram = null;
    }
    bind(e, t) {
      this._setProgram(e.glProgram);
      if (t) return;
      defaultSyncData.textureCount = 0;
      defaultSyncData.blockIndex = 0;
      let r = this._shaderSyncFunctions[e.glProgram._key];
      if (!r) {
        r = this._shaderSyncFunctions[e.glProgram._key] = this._generateShaderSync(e, this);
      }
      this._renderer.buffer.nextBindBase(!!e.glProgram.transformFeedbackVaryings);
      r(this._renderer, e, defaultSyncData);
    }
    updateUniformGroup(e) {
      this._renderer.uniformGroup.updateUniformGroup(e, this._activeProgram, defaultSyncData);
    }
    bindUniformBlock(e, t, r = 0) {
      let a = this._renderer.buffer;
      let s = this._getProgramData(this._activeProgram);
      let o = e._bufferResource;
      if (!o) {
        this._renderer.ubo.updateUniformGroup(e);
      }
      let d = e.buffer;
      let c = a.updateBuffer(d);
      let f = a.freeLocationForBufferBase(c);
      if (o) {
        let { offset: b, size: _ } = e;
        if (b === 0 && _ === d.data.byteLength) {
          a.bindBufferBase(c, f);
        } else {
          a.bindBufferRange(c, f, b);
        }
      } else if (a.getLastBindBaseLocation(c) !== f) {
        a.bindBufferBase(c, f);
      }
      let l = this._activeProgram._uniformBlockData[t].index;
      if (s.uniformBlockBindings[r] !== f) {
        s.uniformBlockBindings[r] = f;
        this._renderer.gl.uniformBlockBinding(s.program, l, f);
      }
    }
    _setProgram(e) {
      if (this._activeProgram === e) return;
      this._activeProgram = e;
      let t = this._getProgramData(e);
      this._gl.useProgram(t.program);
    }
    _getProgramData(e) {
      return this._programDataHash[e._key] || this._createProgramData(e);
    }
    _createProgramData(e) {
      let t = e._key;
      this._programDataHash[t] = generateProgram(this._gl, e);
      return this._programDataHash[t];
    }
    destroy() {
      for (let e of Object.keys(this._programDataHash)) this._programDataHash[e].destroy();
      this._programDataHash = null;
      this._shaderSyncFunctions = null;
      this._activeProgram = null;
      this._renderer = null;
      this._gl = null;
    }
    _generateShaderSync(e, t) {
      return generateShaderSyncCode(e, t);
    }
    resetState() {
      this._activeProgram = null;
    }
  };
  GlShaderSystem.extension = { type: [ExtensionType.WebGLSystem], name: "shader" };
});
