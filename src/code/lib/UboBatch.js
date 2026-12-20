var UboBatch;
var initUboBatch = __esm(() => {
  "use strict";

  UboBatch = class {
    static {
      __name(this, "UboBatch");
    }
    constructor({ minUniformOffsetAlignment }) {
      this._minUniformOffsetAlignment = 256;
      this.byteIndex = 0;
      this._minUniformOffsetAlignment = minUniformOffsetAlignment;
      this.data = new Float32Array(65535);
    }
    clear() {
      this.byteIndex = 0;
    }
    addEmptyGroup(floatCount) {
      if (floatCount > this._minUniformOffsetAlignment / 4)
        throw new Error(`UniformBufferBatch: array is too large: ${floatCount * 4}`);
      let byteIndex = this.byteIndex;
      let endByteIndex = byteIndex + floatCount * 4;
      endByteIndex = Math.ceil(endByteIndex / this._minUniformOffsetAlignment) * this._minUniformOffsetAlignment;
      if (endByteIndex > this.data.length * 4) throw new Error("UniformBufferBatch: ubo batch got too big");
      this.byteIndex = endByteIndex;
      return byteIndex;
    }
    addGroup(values) {
      let byteOffset = this.addEmptyGroup(values.length);
      for (let i = 0; i < values.length; i++) this.data[byteOffset / 4 + i] = values[i];
      return byteOffset;
    }
    destroy() {
      this.data = null;
    }
  };
});
