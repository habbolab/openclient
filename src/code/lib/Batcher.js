function getBatchFromPool() {
  return batchPoolIndex > 0 ? batchPool[--batchPoolIndex] : new Batch();
}
function returnBatchToPool(batch) {
  batch.bindGroup?.destroy();
  batch.bindGroup = null;
  batch.gpuBindGroup = null;
  batch.textures.clear();
  batch.elements = null;
  batchPool[batchPoolIndex++] = batch;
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
        for (let batch of batchPool)
          if (batch) {
            batch.destroy();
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
    constructor(options) {
      this.uid = uid("batcher");
      this.dirty = true;
      this.batchIndex = 0;
      this.batches = [];
      this._elements = [];
      options = { ...Batcher.defaultOptions, ...options };
      if (!options.maxTextures) {
        deprecation("v8.8.0", "maxTextures is a required option for Batcher now, please pass it in the options");
        options.maxTextures = getMaxTexturesPerBatch();
      }
      let { maxTextures, attributesInitialSize, indicesInitialSize } = options;
      this.attributeBuffer = new ViewableBuffer(attributesInitialSize * 4);
      this.indexBuffer = new Uint16Array(indicesInitialSize);
      this.maxTextures = maxTextures;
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
    add(element) {
      this._elements[this.elementSize++] = element;
      element._indexStart = this.indexSize;
      element._attributeStart = this.attributeSize;
      element._batcher = this;
      this.indexSize += element.indexSize;
      this.attributeSize += element.attributeSize * this.vertexSize;
    }
    checkAndUpdateTexture(element, texture) {
      let batch = element._batch;
      let textures = batch.textures;
      let textureId = element._textureId;
      let currentSource = textures.textures[textureId];
      let source = texture._source;
      if (currentSource !== source) {
        if (
          element.renderable?.renderPipeId !== "sprite" ||
          !currentSource ||
          !source ||
          currentSource.alphaMode !== source.alphaMode ||
          !batch.elements
        )
          return false;
        let newTextureId = textures.ids[source.uid];
        let elementOnNewSource = null;
        for (let otherElement of batch.elements)
          if (otherElement !== element) {
            if (otherElement._textureId === textureId) return false;
            if (otherElement._textureId === newTextureId) {
              if (elementOnNewSource) return false;
              elementOnNewSource = otherElement;
            }
          }
        if (newTextureId !== void 0) {
          let renderable = elementOnNewSource?.renderable;
          if (
            renderable?.renderPipeId !== "sprite" ||
            !renderable.didViewUpdate ||
            renderable._texture?._source !== currentSource
          )
            return false;
          textures.textures[newTextureId] = currentSource;
        }
        textures.textures[textureId] = source;
        textures.ids[source.uid] = textureId;
        let relocatedTextureId = newTextureId ?? textures.textures.indexOf(currentSource);
        if (relocatedTextureId === -1) {
          delete textures.ids[currentSource.uid];
        } else {
          textures.ids[currentSource.uid] = relocatedTextureId;
        }
        batch.bindGroup?.destroy();
        batch.bindGroup = null;
        batch.gpuBindGroup = null;
      }
      element.texture = texture;
      return true;
    }
    updateElement(element) {
      this.dirty = true;
      let attributeBuffer = this.attributeBuffer;
      if (element.packAsQuad) {
        this.packQuadAttributes(
          element,
          attributeBuffer.float32View,
          attributeBuffer.uint32View,
          element._attributeStart,
          element._textureId,
        );
      } else {
        this.packAttributes(
          element,
          attributeBuffer.float32View,
          attributeBuffer.uint32View,
          element._attributeStart,
          element._textureId,
        );
      }
    }
    break(instructionSet) {
      let elements = this._elements;
      if (!elements[this.elementStart]) return;
      let batch = getBatchFromPool();
      let textures = batch.textures;
      textures.clear();
      let firstElement = elements[this.elementStart];
      let blendMode = getAdjustedBlendModeBlend(firstElement.blendMode, firstElement.texture._source);
      let topology = firstElement.topology;
      if (this.attributeSize * 4 > this.attributeBuffer.size) {
        this._resizeAttributeBuffer(this.attributeSize * 4);
      }
      if (this.indexSize > this.indexBuffer.length) {
        this._resizeIndexBuffer(this.indexSize);
      }
      let float32View = this.attributeBuffer.float32View;
      let uint32View = this.attributeBuffer.uint32View;
      let indexBuffer = this.indexBuffer;
      let batchIndexSize = this._batchIndexSize;
      let batchIndexStart = this._batchIndexStart;
      let action = "startBatch";
      let batchElements = [];
      let maxTextures = this.maxTextures;
      for (let i = this.elementStart; i < this.elementSize; ++i) {
        let element = elements[i];
        elements[i] = null;
        let source = element.texture._source;
        let adjustedBlendModeBlend = getAdjustedBlendModeBlend(element.blendMode, source);
        let breakRequired = blendMode !== adjustedBlendModeBlend || topology !== element.topology;
        if (source._batchTick === batchTick && !breakRequired) {
          element._textureId = source._textureBindLocation;
          batchIndexSize += element.indexSize;
          if (element.packAsQuad) {
            this.packQuadAttributes(element, float32View, uint32View, element._attributeStart, element._textureId);
            this.packQuadIndex(indexBuffer, element._indexStart, element._attributeStart / this.vertexSize);
          } else {
            this.packAttributes(element, float32View, uint32View, element._attributeStart, element._textureId);
            this.packIndex(element, indexBuffer, element._indexStart, element._attributeStart / this.vertexSize);
          }
          element._batch = batch;
          batchElements.push(element);
          continue;
        }
        source._batchTick = batchTick;
        if (textures.count >= maxTextures || breakRequired) {
          this._finishBatch(
            batch,
            batchIndexStart,
            batchIndexSize - batchIndexStart,
            textures,
            blendMode,
            topology,
            instructionSet,
            action,
            batchElements,
          );
          action = "renderBatch";
          batchIndexStart = batchIndexSize;
          blendMode = adjustedBlendModeBlend;
          topology = element.topology;
          batch = getBatchFromPool();
          textures = batch.textures;
          textures.clear();
          batchElements = [];
          ++batchTick;
        }
        element._textureId = source._textureBindLocation = textures.count;
        textures.ids[source.uid] = textures.count;
        textures.textures[textures.count++] = source;
        element._batch = batch;
        batchElements.push(element);
        batchIndexSize += element.indexSize;
        if (element.packAsQuad) {
          this.packQuadAttributes(element, float32View, uint32View, element._attributeStart, element._textureId);
          this.packQuadIndex(indexBuffer, element._indexStart, element._attributeStart / this.vertexSize);
        } else {
          this.packAttributes(element, float32View, uint32View, element._attributeStart, element._textureId);
          this.packIndex(element, indexBuffer, element._indexStart, element._attributeStart / this.vertexSize);
        }
      }
      if (textures.count > 0) {
        this._finishBatch(
          batch,
          batchIndexStart,
          batchIndexSize - batchIndexStart,
          textures,
          blendMode,
          topology,
          instructionSet,
          action,
          batchElements,
        );
        batchIndexStart = batchIndexSize;
        ++batchTick;
      }
      this.elementStart = this.elementSize;
      this._batchIndexStart = batchIndexStart;
      this._batchIndexSize = batchIndexSize;
    }
    _finishBatch(batch, start, size, textures, blendMode, topology, instructionSet, action, elements) {
      batch.gpuBindGroup = null;
      batch.bindGroup = null;
      batch.action = action;
      batch.batcher = this;
      batch.textures = textures;
      batch.blendMode = blendMode;
      batch.topology = topology;
      batch.start = start;
      batch.size = size;
      batch.elements = elements;
      ++batchTick;
      this.batches[this.batchIndex++] = batch;
      instructionSet.add(batch);
    }
    finish(instructionSet) {
      this.break(instructionSet);
    }
    ensureAttributeBuffer(attributeSize) {
      if (!(attributeSize * 4 <= this.attributeBuffer.size)) {
        this._resizeAttributeBuffer(attributeSize * 4);
      }
    }
    ensureIndexBuffer(indexSize) {
      if (!(indexSize <= this.indexBuffer.length)) {
        this._resizeIndexBuffer(indexSize);
      }
    }
    _resizeAttributeBuffer(size) {
      let newSize = Math.max(size, this.attributeBuffer.size * 2);
      let viewableBuffer = new ViewableBuffer(newSize);
      fastCopy(this.attributeBuffer.rawBinaryData, viewableBuffer.rawBinaryData);
      this.attributeBuffer = viewableBuffer;
    }
    _resizeIndexBuffer(minSize) {
      let indexBuffer = this.indexBuffer;
      let newSize = Math.max(minSize, indexBuffer.length * 1.5);
      newSize += newSize % 2;
      let newBuffer = newSize > 65535 ? new Uint32Array(newSize) : new Uint16Array(newSize);
      if (newBuffer.BYTES_PER_ELEMENT !== indexBuffer.BYTES_PER_ELEMENT)
        for (let i = 0; i < indexBuffer.length; i++) newBuffer[i] = indexBuffer[i];
      else fastCopy(indexBuffer.buffer, newBuffer.buffer);
      this.indexBuffer = newBuffer;
    }
    packQuadIndex(indexBuffer, indexStart, firstVertex) {
      indexBuffer[indexStart] = firstVertex + 0;
      indexBuffer[indexStart + 1] = firstVertex + 1;
      indexBuffer[indexStart + 2] = firstVertex + 2;
      indexBuffer[indexStart + 3] = firstVertex + 0;
      indexBuffer[indexStart + 4] = firstVertex + 2;
      indexBuffer[indexStart + 5] = firstVertex + 3;
    }
    packIndex(element, indexBuffer, indexStart, firstVertex) {
      let indices = element.indices;
      let indexSize = element.indexSize;
      let indexOffset = element.indexOffset;
      let attributeOffset = element.attributeOffset;
      for (let i = 0; i < indexSize; i++)
        indexBuffer[indexStart++] = firstVertex + indices[i + indexOffset] - attributeOffset;
    }
    destroy(options = {}) {
      if (this.batches !== null) {
        for (let i = 0; i < this.batchIndex; i++) returnBatchToPool(this.batches[i]);
        this.batches = null;
        this.geometry.destroy(true);
        this.geometry = null;
        if (options.shader) {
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
