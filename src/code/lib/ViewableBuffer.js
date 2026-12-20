var ViewableBuffer;
var initViewableBuffer = __esm(() => {
  "use strict";

  ViewableBuffer = class {
    static {
      __name(this, "ViewableBuffer");
    }
    constructor(rawBinaryData) {
      if (typeof rawBinaryData == "number") {
        this.rawBinaryData = new ArrayBuffer(rawBinaryData);
      } else {
        if (rawBinaryData instanceof Uint8Array) {
          this.rawBinaryData = rawBinaryData.buffer;
        } else {
          this.rawBinaryData = rawBinaryData;
        }
      }
      this.uint32View = new Uint32Array(this.rawBinaryData);
      this.float32View = new Float32Array(this.rawBinaryData);
      this.size = this.rawBinaryData.byteLength;
    }
    get int8View() {
      if (!this._int8View) {
        this._int8View = new Int8Array(this.rawBinaryData);
      }
      return this._int8View;
    }
    get uint8View() {
      if (!this._uint8View) {
        this._uint8View = new Uint8Array(this.rawBinaryData);
      }
      return this._uint8View;
    }
    get int16View() {
      if (!this._int16View) {
        this._int16View = new Int16Array(this.rawBinaryData);
      }
      return this._int16View;
    }
    get int32View() {
      if (!this._int32View) {
        this._int32View = new Int32Array(this.rawBinaryData);
      }
      return this._int32View;
    }
    get float64View() {
      if (!this._float64Array) {
        this._float64Array = new Float64Array(this.rawBinaryData);
      }
      return this._float64Array;
    }
    get bigUint64View() {
      if (!this._bigUint64Array) {
        this._bigUint64Array = new BigUint64Array(this.rawBinaryData);
      }
      return this._bigUint64Array;
    }
    view(type) {
      return this[`${type}View`];
    }
    destroy() {
      this.rawBinaryData = null;
      this.uint32View = null;
      this.float32View = null;
      this.uint16View = null;
      this._int8View = null;
      this._uint8View = null;
      this._int16View = null;
      this._int32View = null;
      this._float64Array = null;
      this._bigUint64Array = null;
    }
    static sizeOf(type) {
      switch (type) {
        case "int8":
        case "uint8":
          return 1;
        case "int16":
        case "uint16":
          return 2;
        case "int32":
        case "uint32":
        case "float32":
          return 4;
        default:
          throw new Error(`${type} isn't a valid view type`);
      }
    }
  };
});
