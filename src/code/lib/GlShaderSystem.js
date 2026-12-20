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
    constructor(renderer) {
      this._activeProgram = null;
      this._programDataHash = Object.create(null);
      this._shaderSyncFunctions = Object.create(null);
      this._renderer = renderer;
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
      let buffer = this._renderer.buffer;
      let s = this._getProgramData(this._activeProgram);
      let bufferResource = e._bufferResource;
      if (!bufferResource) {
        this._renderer.ubo.updateUniformGroup(e);
      }
      let buffer2 = e.buffer;
      let c = buffer.updateBuffer(buffer2);
      let f = buffer.freeLocationForBufferBase(c);
      if (bufferResource) {
        let { offset: b, size: _ } = e;
        if (b === 0 && _ === buffer2.data.byteLength) {
          buffer.bindBufferBase(c, f);
        } else {
          buffer.bindBufferRange(c, f, b);
        }
      } else if (buffer.getLastBindBaseLocation(c) !== f) {
        buffer.bindBufferBase(c, f);
      }
      let index = this._activeProgram._uniformBlockData[t].index;
      if (s.uniformBlockBindings[r] !== f) {
        s.uniformBlockBindings[r] = f;
        this._renderer.gl.uniformBlockBinding(s.program, index, f);
      }
    }
    _setProgram(activeProgram) {
      if (this._activeProgram === activeProgram) return;
      this._activeProgram = activeProgram;
      let t = this._getProgramData(activeProgram);
      this._gl.useProgram(t.program);
    }
    _getProgramData(e) {
      return this._programDataHash[e._key] || this._createProgramData(e);
    }
    _createProgramData(e) {
      let key = e._key;
      this._programDataHash[key] = generateProgram(this._gl, e);
      return this._programDataHash[key];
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
