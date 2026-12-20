function ensureIsAttribute(attribute) {
  if (attribute instanceof PixiBuffer || Array.isArray(attribute) || attribute.BYTES_PER_ELEMENT) {
    attribute = { buffer: attribute };
  }
  attribute.buffer = ensureIsBuffer(attribute.buffer, false);
  return attribute;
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
    constructor(options = {}) {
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
      let { attributes, indexBuffer, topology } = options;
      this.buffers = [];
      this.attributes = {};
      if (attributes) for (let name in attributes) this.addAttribute(name, attributes[name]);
      this.instanceCount = options.instanceCount ?? 1;
      this.indexCount = options.indexCount ?? 0;
      if (indexBuffer) {
        this.addIndex(indexBuffer);
      }
      this.topology = topology || "triangle-list";
    }
    onBufferUpdate() {
      this._boundsDirty = true;
      this._vertexCountDirty = true;
      this.emit("update", this);
    }
    getAttribute(name) {
      return this.attributes[name];
    }
    getIndex() {
      return this.indexBuffer;
    }
    getBuffer(name) {
      return this.getAttribute(name).buffer;
    }
    get vertexCount() {
      if (!this._vertexCountDirty) return this._vertexCount;
      this._vertexCountDirty = false;
      let attributes = this.attributes;
      for (let name in attributes) {
        let attribute = attributes[name];
        if (attribute.instance) continue;
        let buffer = attribute.buffer;
        this._vertexCount = buffer.data.length / (attribute.stride / 4 || attribute.size);
        return this._vertexCount;
      }
      this._vertexCount = 0;
      return 0;
    }
    getSize() {
      deprecation("8.20.0", "Geometry.getSize is deprecated, please use Geometry.vertexCount instead.");
      return this.vertexCount;
    }
    addAttribute(name, source) {
      let attribute = ensureIsAttribute(source);
      if (this.buffers.indexOf(attribute.buffer) === -1) {
        this.buffers.push(attribute.buffer);
        attribute.buffer.on("update", this.onBufferUpdate, this);
        attribute.buffer.on("change", this.onBufferUpdate, this);
      }
      this.attributes[name] = attribute;
      this._vertexCountDirty = true;
    }
    addIndex(source) {
      this.indexBuffer = ensureIsBuffer(source, true);
      this.buffers.push(this.indexBuffer);
    }
    get bounds() {
      return this._boundsDirty
        ? ((this._boundsDirty = false), getGeometryBounds(this, "aPosition", this._bounds))
        : this._bounds;
    }
    unload() {
      this.emit("unload", this);
      for (let gpuKey in this._gpuData) this._gpuData[gpuKey]?.destroy();
      this._gpuData = Object.create(null);
    }
    destroy(destroyBuffers = false) {
      this.emit("destroy", this);
      for (let buffer of this.buffers) {
        buffer.off("update", this.onBufferUpdate, this);
        buffer.off("change", this.onBufferUpdate, this);
        if (destroyBuffers) {
          buffer.destroy();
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
