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
    contextChange(gl) {
      this.gl = gl;
    }
    updateUniformGroup(uniformGroup, program, syncData) {
      let programData = this._renderer.shader._getProgramData(program);
      if (!uniformGroup.isStatic || uniformGroup._dirtyId !== programData.uniformDirtyGroups[uniformGroup.uid]) {
        programData.uniformDirtyGroups[uniformGroup.uid] = uniformGroup._dirtyId;
        this._getUniformSyncFunction(uniformGroup, program)(
          programData.uniformData,
          uniformGroup.uniforms,
          this._renderer,
          syncData,
        );
      }
    }
    _getUniformSyncFunction(uniformGroup, program) {
      return (
        this._uniformGroupSyncHash[uniformGroup._signature]?.[program._key] ||
        this._createUniformSyncFunction(uniformGroup, program)
      );
    }
    _createUniformSyncFunction(uniformGroup, program) {
      let syncHash =
        this._uniformGroupSyncHash[uniformGroup._signature] ||
        (this._uniformGroupSyncHash[uniformGroup._signature] = {});
      let signature = this._getSignature(uniformGroup, program._uniformData, "u");
      if (!this._cache[signature]) {
        this._cache[signature] = this._generateUniformsSync(uniformGroup, program._uniformData);
      }
      syncHash[program._key] = this._cache[signature];
      return syncHash[program._key];
    }
    _generateUniformsSync(uniformGroup, uniformData) {
      return generateUniformsSync(uniformGroup, uniformData);
    }
    _getSignature(uniformGroup, uniformData, prefix) {
      let uniforms = uniformGroup.uniforms;
      let parts = [`${prefix}-`];
      for (let name in uniforms) {
        parts.push(name);
        if (uniformData[name]) {
          parts.push(uniformData[name].type);
        }
      }
      return parts.join("-");
    }
    destroy() {
      this._renderer = null;
      this._cache = null;
    }
  };
  GlUniformGroupSystem.extension = { type: [ExtensionType.WebGLSystem], name: "uniformGroup" };
});
