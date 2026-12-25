var identityGroupTransform;
var BatchableGraphics;
var initBatchableGraphics = __esm(() => {
  "use strict";

  initMatrix();
  initMultiplyHexColors();
  identityGroupTransform = new Matrix();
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
      let bgrColor = (baseColor >> 16) | (baseColor & 65280) | ((baseColor & 255) << 16);
      let renderable = this.renderable;
      return renderable
        ? multiplyHexColors(bgrColor, renderable.groupColor) + ((this.alpha * renderable.groupAlpha * 255) << 24)
        : bgrColor + ((this.alpha * 255) << 24);
    }
    get transform() {
      return this.renderable?.groupTransform || identityGroupTransform;
    }
    copyTo(target) {
      target.indexOffset = this.indexOffset;
      target.indexSize = this.indexSize;
      target.attributeOffset = this.attributeOffset;
      target.attributeSize = this.attributeSize;
      target.baseColor = this.baseColor;
      target.alpha = this.alpha;
      target.texture = this.texture;
      target.geometryData = this.geometryData;
      target.topology = this.topology;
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
