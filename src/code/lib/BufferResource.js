var BufferResource;
var initBufferResource = __esm(() => {
  "use strict";

  initEventEmitter();
  initUid();
  BufferResource = class extends EventEmitter {
    static {
      __name(this, "BufferResource");
    }
    constructor({ buffer, offset, size, watch: watch = true }) {
      super();
      this.uid = uid("buffer");
      this._resourceType = "bufferResource";
      this._resourceId = uid("resource");
      this._bufferResource = true;
      this.destroyed = false;
      this.buffer = buffer;
      this.offset = offset | 0;
      this.size = size;
      this.watch = watch;
      if (watch) {
        this.buffer.on("change", this.onBufferChange, this);
      }
    }
    get _gcLastUsed() {
      return this.buffer?._gcLastUsed ?? -1;
    }
    set _gcLastUsed(value) {
      if (this.buffer) {
        this.buffer._gcLastUsed = value;
      }
    }
    onBufferChange() {
      this._resourceId = uid("resource");
      this.emit("change", this);
    }
    destroy(destroyBuffer = false) {
      this.destroyed = true;
      if (destroyBuffer) {
        this.buffer.destroy();
      }
      this.emit("change", this);
      if (this.watch) {
        this.buffer.off("change", this.onBufferChange, this);
      }
      this.buffer = null;
      this.removeAllListeners();
    }
  };
});
