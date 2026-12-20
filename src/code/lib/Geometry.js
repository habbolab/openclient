function ensureIsAttribute(i) {
  if (i instanceof PixiBuffer || Array.isArray(i) || i.BYTES_PER_ELEMENT) {
    i = { buffer: i };
  }
  i.buffer = ensureIsBuffer(i.buffer, false);
  return i;
}
var Geometry;
var initGeometry = __esm(() => {
  "use strict";

  initEventEmitter();
  initBounds();
  initUid();
  initDeprecation();
  initBuffer();
  initEnsureIsBuffer();
  initGetGeometryBounds();
  __name(ensureIsAttribute, "ensureIsAttribute");
  Geometry = class extends EventEmitter {
    static {
      __name(this, "Geometry");
    }
    constructor(e = {}) {
      super();
      this._gpuData = Object.create(null);
      this.autoGarbageCollect = true;
      this._gcLastUsed = -1;
      this.uid = uid("geometry");
      this._layoutKey = 0;
      this.instanceCount = 1;
      this.indexCount = 0;
      this._bounds = new Bounds();
      this._boundsDirty = true;
      this._vertexCount = 0;
      this._vertexCountDirty = true;
      let { attributes: t, indexBuffer: r, topology: a } = e;
      this.buffers = [];
      this.attributes = {};
      if (t) for (let s in t) this.addAttribute(s, t[s]);
      this.instanceCount = e.instanceCount ?? 1;
      this.indexCount = e.indexCount ?? 0;
      if (r) {
        this.addIndex(r);
      }
      this.topology = a || "triangle-list";
    }
    onBufferUpdate() {
      this._boundsDirty = true;
      this._vertexCountDirty = true;
      this.emit("update", this);
    }
    getAttribute(e) {
      return this.attributes[e];
    }
    getIndex() {
      return this.indexBuffer;
    }
    getBuffer(e) {
      return this.getAttribute(e).buffer;
    }
    get vertexCount() {
      if (!this._vertexCountDirty) return this._vertexCount;
      this._vertexCountDirty = false;
      let attributes = this.attributes;
      for (let t in attributes) {
        let r = attributes[t];
        if (r.instance) continue;
        let buffer = r.buffer;
        this._vertexCount = buffer.data.length / (r.stride / 4 || r.size);
        return this._vertexCount;
      }
      this._vertexCount = 0;
      return 0;
    }
    getSize() {
      deprecation("8.20.0", "Geometry.getSize is deprecated, please use Geometry.vertexCount instead.");
      return this.vertexCount;
    }
    addAttribute(e, t) {
      let r = ensureIsAttribute(t);
      if (this.buffers.indexOf(r.buffer) === -1) {
        this.buffers.push(r.buffer);
        r.buffer.on("update", this.onBufferUpdate, this);
        r.buffer.on("change", this.onBufferUpdate, this);
      }
      this.attributes[e] = r;
      this._vertexCountDirty = true;
    }
    addIndex(e) {
      this.indexBuffer = ensureIsBuffer(e, true);
      this.buffers.push(this.indexBuffer);
    }
    get bounds() {
      return this._boundsDirty
        ? ((this._boundsDirty = false), getGeometryBounds(this, "aPosition", this._bounds))
        : this._bounds;
    }
    unload() {
      this.emit("unload", this);
      for (let e in this._gpuData) this._gpuData[e]?.destroy();
      this._gpuData = Object.create(null);
    }
    destroy(e = false) {
      this.emit("destroy", this);
      for (let t of this.buffers) {
        t.off("update", this.onBufferUpdate, this);
        t.off("change", this.onBufferUpdate, this);
        if (e) {
          t.destroy();
        }
      }
      this.unload();
      this.removeAllListeners();
      this.attributes = null;
      this.buffers = null;
      this.indexBuffer = null;
      this._bounds = null;
    }
  };
});
