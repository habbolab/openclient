var Ellipse;
var initEllipse = __esm(() => {
  "use strict";

  initRectangle();
  Ellipse = class Ellipse {
    static {
      __name(this, "Ellipse");
    }
    constructor(x = 0, y = 0, halfWidth = 0, halfHeight = 0) {
      this.type = "ellipse";
      this.x = x;
      this.y = y;
      this.halfWidth = halfWidth;
      this.halfHeight = halfHeight;
    }
    clone() {
      return new Ellipse(this.x, this.y, this.halfWidth, this.halfHeight);
    }
    contains(x, y) {
      if (this.halfWidth <= 0 || this.halfHeight <= 0) return false;
      let normalizedX = (x - this.x) / this.halfWidth;
      let normalizedY = (y - this.y) / this.halfHeight;
      normalizedX *= normalizedX;
      normalizedY *= normalizedY;
      return normalizedX + normalizedY <= 1;
    }
    strokeContains(x, y, strokeWidth, alignment = 0.5) {
      let { halfWidth, halfHeight } = this;
      if (halfWidth <= 0 || halfHeight <= 0) return false;
      let outerStrokeWidth = strokeWidth * (1 - alignment);
      let innerStrokeWidth = strokeWidth - outerStrokeWidth;
      let innerHalfWidth = halfWidth - innerStrokeWidth;
      let innerHalfHeight = halfHeight - innerStrokeWidth;
      let outerHalfWidth = halfWidth + outerStrokeWidth;
      let outerHalfHeight = halfHeight + outerStrokeWidth;
      let dx = x - this.x;
      let dy = y - this.y;
      return (dx * dx) / (outerHalfWidth * outerHalfWidth) + (dy * dy) / (outerHalfHeight * outerHalfHeight) > 1
        ? false
        : innerHalfWidth <= 0 || innerHalfHeight <= 0
          ? true
          : (dx * dx) / (innerHalfWidth * innerHalfWidth) + (dy * dy) / (innerHalfHeight * innerHalfHeight) > 1;
    }
    getBounds(out) {
      if (!out) {
        out = new Rectangle();
      }
      out.x = this.x - this.halfWidth;
      out.y = this.y - this.halfHeight;
      out.width = this.halfWidth * 2;
      out.height = this.halfHeight * 2;
      return out;
    }
    copyFrom(source) {
      this.x = source.x;
      this.y = source.y;
      this.halfWidth = source.halfWidth;
      this.halfHeight = source.halfHeight;
      return this;
    }
    copyTo(target) {
      target.copyFrom(this);
      return target;
    }
    toString() {
      return `[pixi.js/math:Ellipse x=${this.x} y=${this.y} halfWidth=${this.halfWidth} halfHeight=${this.halfHeight}]`;
    }
  };
});
