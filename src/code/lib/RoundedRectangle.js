var isCornerWithinStroke;
var RoundedRectangle;
var initRoundedRectangle = __esm(() => {
  "use strict";

  initRectangle();
  isCornerWithinStroke = __name((pointX, pointY, cornerX, cornerY, radius, strokeInner, strokeOuter) => {
    let deltaX = pointX - cornerX;
    let deltaY = pointY - cornerY;
    let distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    return distance >= radius - strokeInner && distance <= radius + strokeOuter;
  }, "isCornerWithinStroke");
  RoundedRectangle = class RoundedRectangle {
    static {
      __name(this, "RoundedRectangle");
    }
    constructor(x = 0, y = 0, width = 0, height = 0, radius = 20) {
      this.type = "roundedRectangle";
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      this.radius = radius;
    }
    getBounds(out) {
      if (!out) {
        out = new Rectangle();
      }
      out.x = this.x;
      out.y = this.y;
      out.width = this.width;
      out.height = this.height;
      return out;
    }
    clone() {
      return new RoundedRectangle(this.x, this.y, this.width, this.height, this.radius);
    }
    copyFrom(source) {
      this.x = source.x;
      this.y = source.y;
      this.width = source.width;
      this.height = source.height;
      this.radius = source.radius;
      return this;
    }
    copyTo(target) {
      target.copyFrom(this);
      return target;
    }
    contains(x, y) {
      if (this.width <= 0 || this.height <= 0) return false;
      if (x >= this.x && x <= this.x + this.width && y >= this.y && y <= this.y + this.height) {
        let radius = Math.max(0, Math.min(this.radius, Math.min(this.width, this.height) / 2));
        if (
          (y >= this.y + radius && y <= this.y + this.height - radius) ||
          (x >= this.x + radius && x <= this.x + this.width - radius)
        )
          return true;
        let deltaX = x - (this.x + radius);
        let deltaY = y - (this.y + radius);
        let radiusSquared = radius * radius;
        if (
          deltaX * deltaX + deltaY * deltaY <= radiusSquared ||
          ((deltaX = x - (this.x + this.width - radius)), deltaX * deltaX + deltaY * deltaY <= radiusSquared) ||
          ((deltaY = y - (this.y + this.height - radius)), deltaX * deltaX + deltaY * deltaY <= radiusSquared) ||
          ((deltaX = x - (this.x + radius)), deltaX * deltaX + deltaY * deltaY <= radiusSquared)
        )
          return true;
      }
      return false;
    }
    strokeContains(pointX, pointY, strokeWidth, alignment = 0.5) {
      let { x, y, width, height } = this;
      let radius = Math.max(0, Math.min(this.radius, Math.min(width, height) / 2));
      let strokeOuter = strokeWidth * (1 - alignment);
      let strokeInner = strokeWidth - strokeOuter;
      let innerX = x + radius;
      let innerY = y + radius;
      let innerWidth = width - radius * 2;
      let innerHeight = height - radius * 2;
      let right = x + width;
      let bottom = y + height;
      return (((pointX >= x - strokeOuter && pointX <= x + strokeInner) ||
        (pointX >= right - strokeInner && pointX <= right + strokeOuter)) &&
        pointY >= innerY &&
        pointY <= innerY + innerHeight) ||
        (((pointY >= y - strokeOuter && pointY <= y + strokeInner) ||
          (pointY >= bottom - strokeInner && pointY <= bottom + strokeOuter)) &&
          pointX >= innerX &&
          pointX <= innerX + innerWidth)
        ? true
        : (pointX < innerX &&
            pointY < innerY &&
            isCornerWithinStroke(pointX, pointY, innerX, innerY, radius, strokeInner, strokeOuter)) ||
            (pointX > right - radius &&
              pointY < innerY &&
              isCornerWithinStroke(pointX, pointY, right - radius, innerY, radius, strokeInner, strokeOuter)) ||
            (pointX > right - radius &&
              pointY > bottom - radius &&
              isCornerWithinStroke(
                pointX,
                pointY,
                right - radius,
                bottom - radius,
                radius,
                strokeInner,
                strokeOuter,
              )) ||
            (pointX < innerX &&
              pointY > bottom - radius &&
              isCornerWithinStroke(pointX, pointY, innerX, bottom - radius, radius, strokeInner, strokeOuter));
    }
    toString() {
      return `[pixi.js/math:RoundedRectangle x=${this.x} y=${this.y}width=${this.width} height=${this.height} radius=${this.radius}]`;
    }
  };
});
