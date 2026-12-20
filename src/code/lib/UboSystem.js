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
    ensureUniformGroup(uniformGroup) {
      let uniformGroupData = this.getUniformGroupData(uniformGroup);
      if (!uniformGroup.buffer) {
        uniformGroup.buffer = new PixiBuffer({
          data: new Float32Array(uniformGroupData.layout.size / 4),
          usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST,
        });
      }
    }
    getUniformGroupData(uniformGroup) {
      return this._syncFunctionHash[uniformGroup._signature] || this._initUniformGroup(uniformGroup);
    }
    _initUniformGroup(uniformGroup) {
      let signature = uniformGroup._signature;
      let groupData = this._syncFunctionHash[signature];
      if (!groupData) {
        let uniformStructures = Object.keys(uniformGroup.uniformStructures).map(
          (structureName) => uniformGroup.uniformStructures[structureName],
        );
        let uboElements = this._adaptor.createUboElements(uniformStructures);
        let syncFunction = this._generateUboSync(uboElements.uboElements);
        groupData = this._syncFunctionHash[signature] = { layout: uboElements, syncFunction };
      }
      return this._syncFunctionHash[signature];
    }
    _generateUboSync(uboElements) {
      return this._adaptor.generateUboSync(uboElements);
    }
    syncUniformGroup(uniformGroup, data, offset) {
      let uniformGroupData = this.getUniformGroupData(uniformGroup);
      if (!uniformGroup.buffer) {
        uniformGroup.buffer = new PixiBuffer({
          data: new Float32Array(uniformGroupData.layout.size / 4),
          usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST,
        });
      }
      let dataInt32 = null;
      if (!data) {
        data = uniformGroup.buffer.data;
        dataInt32 = uniformGroup.buffer.dataInt32;
      }
      if (!offset) {
        offset = 0;
      }
      uniformGroupData.syncFunction(uniformGroup.uniforms, data, dataInt32, offset);
      return true;
    }
    updateUniformGroup(uniformGroup) {
      if (uniformGroup.isStatic && !uniformGroup._dirtyId) return false;
      uniformGroup._dirtyId = 0;
      let synced = this.syncUniformGroup(uniformGroup);
      uniformGroup.buffer.update();
      return synced;
    }
    destroy() {
      this._syncFunctionHash = null;
    }
  };
});
