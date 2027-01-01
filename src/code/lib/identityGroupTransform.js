var identityGroupTransform;
var AbstractBatchableGraphics;
var BatchableGraphicsModule = __esm(() => {
  "use strict";

  initMatrix();
  initMultiplyHexColors();
  identityGroupTransform = new Matrix();
  AbstractBatchableGraphics = class {
    static {
      __name(this, "AbstractBatchableGraphics");
    }
    constructor() {
      this.packAsQuad = false;
      this.topology = "triangle-list";
      this.applyTransform = true;
      this.roundPixels = 0;
      this._batcher = null;
      this._batch = null;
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
    reset() {
      this.applyTransform = true;
      this.renderable = null;
      this.topology = "triangle-list";
    }
    destroy() {
      this.renderable = null;
      this.texture = null;
      this._batcher = null;
      this._batch = null;
    }
  };
});
