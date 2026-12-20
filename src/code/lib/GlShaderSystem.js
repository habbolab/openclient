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
    contextChange(gl) {
      this._gl = gl;
      this._programDataHash = Object.create(null);
      this._shaderSyncFunctions = Object.create(null);
      this._activeProgram = null;
    }
    bind(shader, skipSync) {
      this._setProgram(shader.glProgram);
      if (skipSync) return;
      defaultSyncData.textureCount = 0;
      defaultSyncData.blockIndex = 0;
      let syncFunction = this._shaderSyncFunctions[shader.glProgram._key];
      if (!syncFunction) {
        syncFunction = this._shaderSyncFunctions[shader.glProgram._key] = this._generateShaderSync(shader, this);
      }
      this._renderer.buffer.nextBindBase(!!shader.glProgram.transformFeedbackVaryings);
      syncFunction(this._renderer, shader, defaultSyncData);
    }
    updateUniformGroup(uniformGroup) {
      this._renderer.uniformGroup.updateUniformGroup(uniformGroup, this._activeProgram, defaultSyncData);
    }
    bindUniformBlock(uniformGroup, name, bindingIndex = 0) {
      let buffer = this._renderer.buffer;
      let programData = this._getProgramData(this._activeProgram);
      let bufferResource = uniformGroup._bufferResource;
      if (!bufferResource) {
        this._renderer.ubo.updateUniformGroup(uniformGroup);
      }
      let uniformBuffer = uniformGroup.buffer;
      let glBuffer = buffer.updateBuffer(uniformBuffer);
      let bufferLocation = buffer.freeLocationForBufferBase(glBuffer);
      if (bufferResource) {
        let { offset, size } = uniformGroup;
        if (offset === 0 && size === uniformBuffer.data.byteLength) {
          buffer.bindBufferBase(glBuffer, bufferLocation);
        } else {
          buffer.bindBufferRange(glBuffer, bufferLocation, offset);
        }
      } else if (buffer.getLastBindBaseLocation(glBuffer) !== bufferLocation) {
        buffer.bindBufferBase(glBuffer, bufferLocation);
      }
      let index = this._activeProgram._uniformBlockData[name].index;
      if (programData.uniformBlockBindings[bindingIndex] !== bufferLocation) {
        programData.uniformBlockBindings[bindingIndex] = bufferLocation;
        this._renderer.gl.uniformBlockBinding(programData.program, index, bufferLocation);
      }
    }
    _setProgram(activeProgram) {
      if (this._activeProgram === activeProgram) return;
      this._activeProgram = activeProgram;
      let programData = this._getProgramData(activeProgram);
      this._gl.useProgram(programData.program);
    }
    _getProgramData(program) {
      return this._programDataHash[program._key] || this._createProgramData(program);
    }
    _createProgramData(program) {
      let key = program._key;
      this._programDataHash[key] = generateProgram(this._gl, program);
      return this._programDataHash[key];
    }
    destroy() {
      for (let key of Object.keys(this._programDataHash)) this._programDataHash[key].destroy();
      this._programDataHash = null;
      this._shaderSyncFunctions = null;
      this._activeProgram = null;
      this._renderer = null;
      this._gl = null;
    }
    _generateShaderSync(shader, shaderSystem) {
      return generateShaderSyncCode(shader, shaderSystem);
    }
    resetState() {
      this._activeProgram = null;
    }
  };
  GlShaderSystem.extension = { type: [ExtensionType.WebGLSystem], name: "shader" };
});
