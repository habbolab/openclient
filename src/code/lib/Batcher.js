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
      for (let e = 0; e < this.batchIndex; e++) returnBatchToPool(this.batches[e]);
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
      let t = this.attributeBuffer;
      if (e.packAsQuad) {
        this.packQuadAttributes(e, t.float32View, t.uint32View, e._attributeStart, e._textureId);
      } else {
        this.packAttributes(e, t.float32View, t.uint32View, e._attributeStart, e._textureId);
      }
    }
    break(e) {
      let t = this._elements;
      if (!t[this.elementStart]) return;
      let r = getBatchFromPool();
      let a = r.textures;
      a.clear();
      let s = t[this.elementStart];
      let o = getAdjustedBlendModeBlend(s.blendMode, s.texture._source);
      let d = s.topology;
      if (this.attributeSize * 4 > this.attributeBuffer.size) {
        this._resizeAttributeBuffer(this.attributeSize * 4);
      }
      if (this.indexSize > this.indexBuffer.length) {
        this._resizeIndexBuffer(this.indexSize);
      }
      let c = this.attributeBuffer.float32View;
      let f = this.attributeBuffer.uint32View;
      let l = this.indexBuffer;
      let b = this._batchIndexSize;
      let _ = this._batchIndexStart;
      let u = "startBatch";
      let p = [];
      let m = this.maxTextures;
      for (let v = this.elementStart; v < this.elementSize; ++v) {
        let w = t[v];
        t[v] = null;
        let C = w.texture._source;
        let E = getAdjustedBlendModeBlend(w.blendMode, C);
        let R = o !== E || d !== w.topology;
        if (C._batchTick === batchTick && !R) {
          w._textureId = C._textureBindLocation;
          b += w.indexSize;
          if (w.packAsQuad) {
            this.packQuadAttributes(w, c, f, w._attributeStart, w._textureId);
            this.packQuadIndex(l, w._indexStart, w._attributeStart / this.vertexSize);
          } else {
            this.packAttributes(w, c, f, w._attributeStart, w._textureId);
            this.packIndex(w, l, w._indexStart, w._attributeStart / this.vertexSize);
          }
          w._batch = r;
          p.push(w);
          continue;
        }
        C._batchTick = batchTick;
        if (a.count >= m || R) {
          this._finishBatch(r, _, b - _, a, o, d, e, u, p);
          u = "renderBatch";
          _ = b;
          o = E;
          d = w.topology;
          r = getBatchFromPool();
          a = r.textures;
          a.clear();
          p = [];
          ++batchTick;
        }
        w._textureId = C._textureBindLocation = a.count;
        a.ids[C.uid] = a.count;
        a.textures[a.count++] = C;
        w._batch = r;
        p.push(w);
        b += w.indexSize;
        if (w.packAsQuad) {
          this.packQuadAttributes(w, c, f, w._attributeStart, w._textureId);
          this.packQuadIndex(l, w._indexStart, w._attributeStart / this.vertexSize);
        } else {
          this.packAttributes(w, c, f, w._attributeStart, w._textureId);
          this.packIndex(w, l, w._indexStart, w._attributeStart / this.vertexSize);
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
      let r = new ViewableBuffer(t);
      fastCopy(this.attributeBuffer.rawBinaryData, r.rawBinaryData);
      this.attributeBuffer = r;
    }
    _resizeIndexBuffer(e) {
      let t = this.indexBuffer;
      let r = Math.max(e, t.length * 1.5);
      r += r % 2;
      let a = r > 65535 ? new Uint32Array(r) : new Uint16Array(r);
      if (a.BYTES_PER_ELEMENT !== t.BYTES_PER_ELEMENT) for (let s = 0; s < t.length; s++) a[s] = t[s];
      else fastCopy(t.buffer, a.buffer);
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
      let s = e.indices;
      let o = e.indexSize;
      let d = e.indexOffset;
      let c = e.attributeOffset;
      for (let f = 0; f < o; f++) t[r++] = a + s[f + d] - c;
    }
    destroy(e = {}) {
      if (this.batches !== null) {
        for (let t = 0; t < this.batchIndex; t++) returnBatchToPool(this.batches[t]);
        this.batches = null;
        this.geometry.destroy(true);
        this.geometry = null;
        if (e.shader) {
          this.shader?.destroy();
          this.shader = null;
        }
        for (let t = 0; t < this._elements.length; t++)
          if (this._elements[t]) {
            this._elements[t]._batch = null;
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
