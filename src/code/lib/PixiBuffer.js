var PixiBuffer;
var initBuffer = __esm(() => {
  "use strict";

  initEventEmitter();
  initUid();
  initBufferUsage();
  PixiBuffer = class extends EventEmitter {
    static {
      __name(this, "Buffer");
    }
    constructor(options) {
      let { data, size } = options;
      let { usage, label, shrinkToFit, indexFormat: indexFormatOption } = options;
      super();
      this._gpuData = Object.create(null);
      this._gcLastUsed = -1;
      this.uid = uid("buffer");
      this._resourceType = "buffer";
      this._resourceId = uid("resource");
      this._updateID = 1;
      this._updateOffset = 0;
      this._dataInt32 = null;
      this._autoGarbageCollect = true;
      this.shrinkToFit = true;
      this.destroyed = false;
      if (data instanceof Array) {
        data = new Float32Array(data);
      }
      this._data = data;
      size ?? (size = data?.byteLength);
      let mappedAtCreation = !!data;
      this.descriptor = { size, usage, mappedAtCreation, label };
      this.shrinkToFit = shrinkToFit ?? true;
      this._indexFormat = indexFormatOption ?? "uint32";
    }
    get indexFormat() {
      return this._data ? (this._data.BYTES_PER_ELEMENT === 2 ? "uint16" : "uint32") : this._indexFormat;
    }
    get _indexLength() {
      return this._data ? this._data.length : this.descriptor.size / (this._indexFormat === "uint16" ? 2 : 4);
    }
    get data() {
      return this._data;
    }
    set data(data) {
      this.setDataWithSize(data, data.length, true);
    }
    get dataInt32() {
      if (!this._dataInt32) {
        this._dataInt32 = new Int32Array(this.data.buffer);
      }
      return this._dataInt32;
    }
    get static() {
      return !!(this.descriptor.usage & BufferUsage.STATIC);
    }
    set static(value) {
      if (value) {
        this.descriptor.usage |= BufferUsage.STATIC;
      } else {
        this.descriptor.usage &= ~BufferUsage.STATIC;
      }
    }
    get autoGarbageCollect() {
      return this._autoGarbageCollect && !!this._data;
    }
    set autoGarbageCollect(autoGarbageCollect) {
      this._autoGarbageCollect = autoGarbageCollect;
    }
    setDataWithSize(data, size, emitUpdate) {
      this._updateID++;
      this._updateSize = size * data.BYTES_PER_ELEMENT;
      this._updateOffset = 0;
      if (this._data === data) {
        if (emitUpdate) {
          this.emit("update", this);
        }
        return;
      }
      let previousData = this._data;
      this._data = data;
      this._dataInt32 = null;
      if (!previousData || previousData.length !== data.length) {
        if (!this.shrinkToFit && previousData && data.byteLength < previousData.byteLength) {
          if (emitUpdate) {
            this.emit("update", this);
          }
        } else {
          this.descriptor.size = data.byteLength;
          this._resourceId = uid("resource");
          this.emit("change", this);
        }
        return;
      }
      if (emitUpdate) {
        this.emit("update", this);
      }
    }
    update(size, offset) {
      this._updateSize = size;
      this._updateOffset = offset || 0;
      this._updateID++;
      this.emit("update", this);
    }
    unload() {
      this.emit("unload", this);
      for (let key in this._gpuData) this._gpuData[key]?.destroy();
      this._gpuData = Object.create(null);
      if (!this.destroyed) {
        this._resourceId = uid("resource");
        this.emit("change", this);
      }
    }
    destroy() {
      this.destroyed = true;
      this.unload();
      this.emit("destroy", this);
      this.emit("change", this);
      this._data = null;
      this.descriptor = null;
      this.removeAllListeners();
    }
  };
});
