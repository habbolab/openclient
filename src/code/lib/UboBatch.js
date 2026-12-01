var UboBatch;
var initUboBatch = __esm(() => {
  "use strict";

  UboBatch = class {
    static {
      __name(this, "UboBatch");
    }
    constructor({ minUniformOffsetAlignment: e }) {
      this._minUniformOffsetAlignment = 256;
      this.byteIndex = 0;
      this._minUniformOffsetAlignment = e;
      this.data = new Float32Array(65535);
    }
    clear() {
      this.byteIndex = 0;
    }
    addEmptyGroup(e) {
      if (e > this._minUniformOffsetAlignment / 4) throw new Error(`UniformBufferBatch: array is too large: ${e * 4}`);
      let t = this.byteIndex;
      let r = t + e * 4;
      r = Math.ceil(r / this._minUniformOffsetAlignment) * this._minUniformOffsetAlignment;
      if (r > this.data.length * 4) throw new Error("UniformBufferBatch: ubo batch got too big");
      this.byteIndex = r;
      return t;
    }
    addGroup(e) {
      let t = this.addEmptyGroup(e.length);
      for (let r = 0; r < e.length; r++) this.data[t / 4 + r] = e[r];
      return t;
    }
    destroy() {
      this.data = null;
    }
  };
});
