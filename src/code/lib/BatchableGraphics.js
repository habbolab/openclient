var ____r;
var BatchableGraphics;
var initBatchableGraphics = __esm(() => {
  "use strict";

  initMatrix();
  initMultiplyHexColors();
  ____r = new Matrix();
  BatchableGraphics = class {
    static {
      __name(this, "BatchableGraphics");
    }
    constructor() {
      this.packAsQuad = false;
      this.batcherName = "default";
      this.topology = "triangle-list";
      this.applyTransform = true;
      this.roundPixels = 0;
      this._batcher = null;
      this._batch = null;
    }
    get uvs() {
      return this.geometryData.uvs;
    }
    get positions() {
      return this.geometryData.vertices;
    }
    get indices() {
      return this.geometryData.indices;
    }
    get blendMode() {
      return this.renderable && this.applyTransform ? this.renderable.groupBlendMode : "normal";
    }
    get color() {
      let baseColor = this.baseColor;
      let t = (baseColor >> 16) | (baseColor & 65280) | ((baseColor & 255) << 16);
      let renderable = this.renderable;
      return renderable
        ? multiplyHexColors(t, renderable.groupColor) + ((this.alpha * renderable.groupAlpha * 255) << 24)
        : t + ((this.alpha * 255) << 24);
    }
    get transform() {
      return this.renderable?.groupTransform || ____r;
    }
    copyTo(e) {
      e.indexOffset = this.indexOffset;
      e.indexSize = this.indexSize;
      e.attributeOffset = this.attributeOffset;
      e.attributeSize = this.attributeSize;
      e.baseColor = this.baseColor;
      e.alpha = this.alpha;
      e.texture = this.texture;
      e.geometryData = this.geometryData;
      e.topology = this.topology;
    }
    reset() {
      this.applyTransform = true;
      this.renderable = null;
      this.topology = "triangle-list";
    }
    destroy() {
      this.renderable = null;
      this.texture = null;
      this.geometryData = null;
      this._batcher = null;
      this._batch = null;
    }
  };
});
