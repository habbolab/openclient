var defaultSyncData;
var GlShaderSystem;
var initGlShaderSystem = __esm(() => {
  "use strict";

  initExtensions();
  initWarn();
  initGenerateShaderSyncCode();
  initGenerateProgram();
  defaultSyncData = { textureCount: 0 };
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
      let syncFunction = this._shaderSyncFunctions[shader.glProgram._key];
      if (!syncFunction) {
        syncFunction = this._shaderSyncFunctions[shader.glProgram._key] = this._generateShaderSync(shader, this);
      }
      syncFunction(this._renderer, shader, defaultSyncData);
    }
    updateUniformGroup(uniformGroup) {
      this._renderer.uniformGroup.updateUniformGroup(uniformGroup, this._activeProgram, defaultSyncData);
    }
    bindUniformBlock(uniformGroup, blockName) {
      let buffer = this._renderer.buffer;
      let { binding: bindingIndex } = this._activeProgram._uniformBlockData[blockName];
      let bufferResource = uniformGroup._bufferResource;
      if (!bufferResource) {
        this._renderer.ubo.updateUniformGroup(uniformGroup);
      }
      let gpuBuffer = buffer.updateBuffer(uniformGroup.buffer);
      if (!bufferResource) {
        buffer.bindBufferBase(gpuBuffer, bindingIndex);
        return;
      }
      let { offset, size } = uniformGroup;
      if (offset === 0 && (size === void 0 || size === gpuBuffer.byteLength)) {
        buffer.bindBufferBase(gpuBuffer, bindingIndex);
        return;
      }
      let minUniformBufferOffsetAlignment = this._renderer.limits.minUniformBufferOffsetAlignment;
      if (offset % minUniformBufferOffsetAlignment !== 0) {
        warn(
          `[GlShaderSystem] uniform block "${blockName}" has a BufferResource offset of ${offset}, which is not a multiple of renderer.limits.minUniformBufferOffsetAlignment (${minUniformBufferOffsetAlignment}). WebGL will not bind it.`,
        );
      }
      buffer.bindBufferRange(gpuBuffer, bindingIndex, offset, size);
    }
    _setProgram(activeProgram) {
      if (this._activeProgram === activeProgram) return;
      this._activeProgram = activeProgram;
      let programData = this._getProgramData(activeProgram);
      this._gl.useProgram(programData.program);
      this._renderer.renderTarget.adaptor.setFragmentOutputs(activeProgram);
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
