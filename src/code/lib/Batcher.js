function getBatchFromPool() {
  return batchPoolIndex > 0 ? batchPool[--batchPoolIndex] : new Batch();
}
function returnBatchToPool(i) {
  i.bindGroup?.destroy();
  i.bindGroup = null;
  i.gpuBindGroup = null;
  i.textures.clear();
  i.elements = null;
  batchPool[batchPoolIndex++] = i;
}
var Batch;
var batchPool;
var batchPoolIndex;
var batchTick;
var Batcher;
var PixiBatcher;
var initBatcher = __esm(() => {
  "use strict";

  initUid();
  initViewableBuffer();
  initDeprecation();
  initGlobalResourceRegistry();
  initFastCopy();
  initGetAdjustedBlendModeBlend();
  initGetMaxTexturesPerBatch();
  initBatchTextureArray();
  Batch = class {
    static {
      __name(this, "Batch");
    }
    constructor() {
      this.renderPipeId = "batch";
      this.action = "startBatch";
      this.start = 0;
      this.size = 0;
      this.textures = new BatchTextureArray();
      this.blendMode = "normal";
      this.topology = "triangle-strip";
      this.canBundle = true;
    }
    destroy() {
      this.bindGroup?.destroy();
      this.textures = null;
      this.gpuBindGroup = null;
      this.bindGroup = null;
      this.batcher = null;
      this.elements = null;
    }
  };
  batchPool = [];
  batchPoolIndex = 0;
  GlobalResourceRegistry.register({
    clear: __name(() => {
      if (batchPool.length > 0)
        for (let i of batchPool)
          if (i) {
            i.destroy();
          }
      batchPool.length = 0;
      batchPoolIndex = 0;
    }, "clear"),
  });
  __name(getBatchFromPool, "getBatchFromPool");
  __name(returnBatchToPool, "returnBatchToPool");
  batchTick = 0;
  Batcher = class Batcher {
    static {
      __name(this, "_Batcher");
    }
    constructor(e) {
      this.uid = uid("batcher");
      this.dirty = true;
      this.batchIndex = 0;
      this.batches = [];
      this._elements = [];
      e = { ...Batcher.defaultOptions, ...e };
      if (!e.maxTextures) {
        deprecation("v8.8.0", "maxTextures is a required option for Batcher now, please pass it in the options");
        e.maxTextures = getMaxTexturesPerBatch();
      }
      let { maxTextures: t, attributesInitialSize: r, indicesInitialSize: a } = e;
      this.attributeBuffer = new ViewableBuffer(r * 4);
      this.indexBuffer = new Uint16Array(a);
      this.maxTextures = t;
    }
    begin() {
      this.elementSize = 0;
      this.elementStart = 0;
      this.indexSize = 0;
      this.attributeSize = 0;
      for (let i = 0; i < this.batchIndex; i++) returnBatchToPool(this.batches[i]);
      this.batchIndex = 0;
      this._batchIndexStart = 0;
      this._batchIndexSize = 0;
      this.dirty = true;
    }
    add(e) {
      this._elements[this.elementSize++] = e;
      e._indexStart = this.indexSize;
      e._attributeStart = this.attributeSize;
      e._batcher = this;
      this.indexSize += e.indexSize;
      this.attributeSize += e.attributeSize * this.vertexSize;
    }
    checkAndUpdateTexture(e, t) {
      if (e._batch.textures.textures[e._textureId] !== t._source) return false;
      let r = e._batch.textures.ids[t._source.uid];
      return !r && r !== 0 ? false : ((e._textureId = r), (e.texture = t), true);
    }
    updateElement(e) {
      this.dirty = true;
      let attributeBuffer = this.attributeBuffer;
      if (e.packAsQuad) {
        this.packQuadAttributes(
          e,
          attributeBuffer.float32View,
          attributeBuffer.uint32View,
          e._attributeStart,
          e._textureId,
        );
      } else {
        this.packAttributes(
          e,
          attributeBuffer.float32View,
          attributeBuffer.uint32View,
          e._attributeStart,
          e._textureId,
        );
      }
    }
    break(e) {
      let elements = this._elements;
      if (!elements[this.elementStart]) return;
      let r = getBatchFromPool();
      let a = r.textures;
      a.clear();
      let s = elements[this.elementStart];
      let o = getAdjustedBlendModeBlend(s.blendMode, s.texture._source);
      let d = s.topology;
      if (this.attributeSize * 4 > this.attributeBuffer.size) {
        this._resizeAttributeBuffer(this.attributeSize * 4);
      }
      if (this.indexSize > this.indexBuffer.length) {
        this._resizeIndexBuffer(this.indexSize);
      }
      let float32View = this.attributeBuffer.float32View;
      let uint32View = this.attributeBuffer.uint32View;
      let indexBuffer = this.indexBuffer;
      let b = this._batchIndexSize;
      let _ = this._batchIndexStart;
      let u = "startBatch";
      let p = [];
      let maxTextures = this.maxTextures;
      for (let i = this.elementStart; i < this.elementSize; ++i) {
        let w = elements[i];
        elements[i] = null;
        let source = w.texture._source;
        let adjustedBlendModeBlend = getAdjustedBlendModeBlend(w.blendMode, source);
        let T = o !== adjustedBlendModeBlend || d !== w.topology;
        if (source._batchTick === batchTick && !T) {
          w._textureId = source._textureBindLocation;
          b += w.indexSize;
          if (w.packAsQuad) {
            this.packQuadAttributes(w, float32View, uint32View, w._attributeStart, w._textureId);
            this.packQuadIndex(indexBuffer, w._indexStart, w._attributeStart / this.vertexSize);
          } else {
            this.packAttributes(w, float32View, uint32View, w._attributeStart, w._textureId);
            this.packIndex(w, indexBuffer, w._indexStart, w._attributeStart / this.vertexSize);
          }
          w._batch = r;
          p.push(w);
          continue;
        }
        source._batchTick = batchTick;
        if (a.count >= maxTextures || T) {
          this._finishBatch(r, _, b - _, a, o, d, e, u, p);
          u = "renderBatch";
          _ = b;
          o = adjustedBlendModeBlend;
          d = w.topology;
          r = getBatchFromPool();
          a = r.textures;
          a.clear();
          p = [];
          ++batchTick;
        }
        w._textureId = source._textureBindLocation = a.count;
        a.ids[source.uid] = a.count;
        a.textures[a.count++] = source;
        w._batch = r;
        p.push(w);
        b += w.indexSize;
        if (w.packAsQuad) {
          this.packQuadAttributes(w, float32View, uint32View, w._attributeStart, w._textureId);
          this.packQuadIndex(indexBuffer, w._indexStart, w._attributeStart / this.vertexSize);
        } else {
          this.packAttributes(w, float32View, uint32View, w._attributeStart, w._textureId);
          this.packIndex(w, indexBuffer, w._indexStart, w._attributeStart / this.vertexSize);
        }
      }
      if (a.count > 0) {
        this._finishBatch(r, _, b - _, a, o, d, e, u, p);
        _ = b;
        ++batchTick;
      }
      this.elementStart = this.elementSize;
      this._batchIndexStart = _;
      this._batchIndexSize = b;
    }
    _finishBatch(e, t, r, a, s, o, d, c, f) {
      e.gpuBindGroup = null;
      e.bindGroup = null;
      e.action = c;
      e.batcher = this;
      e.textures = a;
      e.blendMode = s;
      e.topology = o;
      e.start = t;
      e.size = r;
      e.elements = f;
      ++batchTick;
      this.batches[this.batchIndex++] = e;
      d.add(e);
    }
    finish(e) {
      this.break(e);
    }
    ensureAttributeBuffer(e) {
      if (!(e * 4 <= this.attributeBuffer.size)) {
        this._resizeAttributeBuffer(e * 4);
      }
    }
    ensureIndexBuffer(e) {
      if (!(e <= this.indexBuffer.length)) {
        this._resizeIndexBuffer(e);
      }
    }
    _resizeAttributeBuffer(e) {
      let t = Math.max(e, this.attributeBuffer.size * 2);
      let viewableBuffer = new ViewableBuffer(t);
      fastCopy(this.attributeBuffer.rawBinaryData, viewableBuffer.rawBinaryData);
      this.attributeBuffer = viewableBuffer;
    }
    _resizeIndexBuffer(e) {
      let indexBuffer = this.indexBuffer;
      let r = Math.max(e, indexBuffer.length * 1.5);
      r += r % 2;
      let a = r > 65535 ? new Uint32Array(r) : new Uint16Array(r);
      if (a.BYTES_PER_ELEMENT !== indexBuffer.BYTES_PER_ELEMENT)
        for (let i = 0; i < indexBuffer.length; i++) a[i] = indexBuffer[i];
      else fastCopy(indexBuffer.buffer, a.buffer);
      this.indexBuffer = a;
    }
    packQuadIndex(e, t, r) {
      e[t] = r + 0;
      e[t + 1] = r + 1;
      e[t + 2] = r + 2;
      e[t + 3] = r + 0;
      e[t + 4] = r + 2;
      e[t + 5] = r + 3;
    }
    packIndex(e, t, r, a) {
      let indices = e.indices;
      let indexSize = e.indexSize;
      let indexOffset = e.indexOffset;
      let attributeOffset = e.attributeOffset;
      for (let i = 0; i < indexSize; i++) t[r++] = a + indices[i + indexOffset] - attributeOffset;
    }
    destroy(e = {}) {
      if (this.batches !== null) {
        for (let i = 0; i < this.batchIndex; i++) returnBatchToPool(this.batches[i]);
        this.batches = null;
        this.geometry.destroy(true);
        this.geometry = null;
        if (e.shader) {
          this.shader?.destroy();
          this.shader = null;
        }
        for (let i = 0; i < this._elements.length; i++)
          if (this._elements[i]) {
            this._elements[i]._batch = null;
          }
        this._elements = null;
        this.indexBuffer = null;
        this.attributeBuffer.destroy();
        this.attributeBuffer = null;
      }
    }
  };
  Batcher.defaultOptions = { maxTextures: null, attributesInitialSize: 4, indicesInitialSize: 6 };
  PixiBatcher = Batcher;
});
