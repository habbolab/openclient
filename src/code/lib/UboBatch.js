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
    addEmptyGroup(e) {
      if (e > this._minUniformOffsetAlignment / 4) throw new Error(`UniformBufferBatch: array is too large: ${e * 4}`);
      let byteIndex = this.byteIndex;
      let r = byteIndex + e * 4;
      r = Math.ceil(r / this._minUniformOffsetAlignment) * this._minUniformOffsetAlignment;
      if (r > this.data.length * 4) throw new Error("UniformBufferBatch: ubo batch got too big");
      this.byteIndex = r;
      return byteIndex;
    }
    addGroup(e) {
      let t = this.addEmptyGroup(e.length);
      for (let i = 0; i < e.length; i++) this.data[t / 4 + i] = e[i];
      return t;
    }
    destroy() {
      this.data = null;
    }
  };
});
