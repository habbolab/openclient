var rectangleTempPoints;
var Rectangle;
var initRectangle = __esm(() => {
  "use strict";

  initPoint();
  rectangleTempPoints = [new Point(), new Point(), new Point(), new Point()];
  Rectangle = class Rectangle {
    static {
      __name(this, "Rectangle");
    }
    constructor(x = 0, y = 0, width = 0, height = 0) {
      this.type = "rectangle";
      this.x = Number(x);
      this.y = Number(y);
      this.width = Number(width);
      this.height = Number(height);
    }
    get left() {
      return this.x;
    }
    get right() {
      return this.x + this.width;
    }
    get top() {
      return this.y;
    }
    get bottom() {
      return this.y + this.height;
    }
    isEmpty() {
      return this.left === this.right || this.top === this.bottom;
    }
    static get EMPTY() {
      return new Rectangle(0, 0, 0, 0);
    }
    clone() {
      return new Rectangle(this.x, this.y, this.width, this.height);
    }
    copyFromBounds(bounds) {
      this.x = bounds.minX;
      this.y = bounds.minY;
      this.width = bounds.maxX - bounds.minX;
      this.height = bounds.maxY - bounds.minY;
      return this;
    }
    copyFrom(rectangle) {
      this.x = rectangle.x;
      this.y = rectangle.y;
      this.width = rectangle.width;
      this.height = rectangle.height;
      return this;
    }
    copyTo(rectangle) {
      rectangle.copyFrom(this);
      return rectangle;
    }
    contains(x, y) {
      return this.width <= 0 || this.height <= 0
        ? false
        : x >= this.x && x < this.x + this.width && y >= this.y && y < this.y + this.height;
    }
    strokeContains(x, y, strokeWidth, alignment = 0.5) {
      let { width, height } = this;
      if (width <= 0 || height <= 0) return false;
      let rectX = this.x;
      let rectY = this.y;
      let outerWidth = strokeWidth * (1 - alignment);
      let innerWidth = strokeWidth - outerWidth;
      let outerLeft = rectX - outerWidth;
      let outerRight = rectX + width + outerWidth;
      let outerTop = rectY - outerWidth;
      let outerBottom = rectY + height + outerWidth;
      let innerLeft = rectX + innerWidth;
      let innerRight = rectX + width - innerWidth;
      let innerTop = rectY + innerWidth;
      let innerBottom = rectY + height - innerWidth;
      return (
        x >= outerLeft &&
        x <= outerRight &&
        y >= outerTop &&
        y <= outerBottom &&
        !(x > innerLeft && x < innerRight && y > innerTop && y < innerBottom)
      );
    }
    intersects(rectangle, transform) {
      if (!transform) {
        let overlapLeft = this.x < rectangle.x ? rectangle.x : this.x;
        if ((this.right > rectangle.right ? rectangle.right : this.right) <= overlapLeft) return false;
        let overlapTop = this.y < rectangle.y ? rectangle.y : this.y;
        return (this.bottom > rectangle.bottom ? rectangle.bottom : this.bottom) > overlapTop;
      }
      let left = this.left;
      let right = this.right;
      let top = this.top;
      let bottom = this.bottom;
      if (right <= left || bottom <= top) return false;
      let topLeft = rectangleTempPoints[0].set(rectangle.left, rectangle.top);
      let bottomLeft = rectangleTempPoints[1].set(rectangle.left, rectangle.bottom);
      let topRight = rectangleTempPoints[2].set(rectangle.right, rectangle.top);
      let bottomRight = rectangleTempPoints[3].set(rectangle.right, rectangle.bottom);
      if (topRight.x <= topLeft.x || bottomLeft.y <= topLeft.y) return false;
      let determinantSign = Math.sign(transform.a * transform.d - transform.b * transform.c);
      if (
        determinantSign === 0 ||
        (transform.apply(topLeft, topLeft),
        transform.apply(bottomLeft, bottomLeft),
        transform.apply(topRight, topRight),
        transform.apply(bottomRight, bottomRight),
        Math.max(topLeft.x, bottomLeft.x, topRight.x, bottomRight.x) <= left ||
          Math.min(topLeft.x, bottomLeft.x, topRight.x, bottomRight.x) >= right ||
          Math.max(topLeft.y, bottomLeft.y, topRight.y, bottomRight.y) <= top ||
          Math.min(topLeft.y, bottomLeft.y, topRight.y, bottomRight.y) >= bottom)
      )
        return false;
      let normalX = determinantSign * (bottomLeft.y - topLeft.y);
      let normalY = determinantSign * (topLeft.x - bottomLeft.x);
      let projectedLeftTop = normalX * left + normalY * top;
      let projectedRightTop = normalX * right + normalY * top;
      let projectedLeftBottom = normalX * left + normalY * bottom;
      let projectedRightBottom = normalX * right + normalY * bottom;
      if (
        Math.max(projectedLeftTop, projectedRightTop, projectedLeftBottom, projectedRightBottom) <=
          normalX * topLeft.x + normalY * topLeft.y ||
        Math.min(projectedLeftTop, projectedRightTop, projectedLeftBottom, projectedRightBottom) >=
          normalX * bottomRight.x + normalY * bottomRight.y
      )
        return false;
      let secondNormalX = determinantSign * (topLeft.y - topRight.y);
      let secondNormalY = determinantSign * (topRight.x - topLeft.x);
      let secondProjectedLeftTop = secondNormalX * left + secondNormalY * top;
      let secondProjectedRightTop = secondNormalX * right + secondNormalY * top;
      let secondProjectedLeftBottom = secondNormalX * left + secondNormalY * bottom;
      let secondProjectedRightBottom = secondNormalX * right + secondNormalY * bottom;
      return !(
        Math.max(
          secondProjectedLeftTop,
          secondProjectedRightTop,
          secondProjectedLeftBottom,
          secondProjectedRightBottom,
        ) <=
          secondNormalX * topLeft.x + secondNormalY * topLeft.y ||
        Math.min(
          secondProjectedLeftTop,
          secondProjectedRightTop,
          secondProjectedLeftBottom,
          secondProjectedRightBottom,
        ) >=
          secondNormalX * bottomRight.x + secondNormalY * bottomRight.y
      );
    }
    pad(paddingX = 0, paddingY = paddingX) {
      this.x -= paddingX;
      this.y -= paddingY;
      this.width += paddingX * 2;
      this.height += paddingY * 2;
      return this;
    }
    fit(rectangle) {
      let left = Math.max(this.x, rectangle.x);
      let right = Math.min(this.x + this.width, rectangle.x + rectangle.width);
      let top = Math.max(this.y, rectangle.y);
      let bottom = Math.min(this.y + this.height, rectangle.y + rectangle.height);
      this.x = left;
      this.width = Math.max(right - left, 0);
      this.y = top;
      this.height = Math.max(bottom - top, 0);
      return this;
    }
    ceil(resolution = 1, epsilon = 0.001) {
      let maxX = Math.ceil((this.x + this.width - epsilon) * resolution) / resolution;
      let maxY = Math.ceil((this.y + this.height - epsilon) * resolution) / resolution;
      this.x = Math.floor((this.x + epsilon) * resolution) / resolution;
      this.y = Math.floor((this.y + epsilon) * resolution) / resolution;
      this.width = maxX - this.x;
      this.height = maxY - this.y;
      return this;
    }
    scale(x, y = x) {
      this.x *= x;
      this.y *= y;
      this.width *= x;
      this.height *= y;
      return this;
    }
    enlarge(rectangle) {
      let minX = Math.min(this.x, rectangle.x);
      let maxX = Math.max(this.x + this.width, rectangle.x + rectangle.width);
      let minY = Math.min(this.y, rectangle.y);
      let maxY = Math.max(this.y + this.height, rectangle.y + rectangle.height);
      this.x = minX;
      this.width = maxX - minX;
      this.y = minY;
      this.height = maxY - minY;
      return this;
    }
    getBounds(rectangle) {
      if (!rectangle) {
        rectangle = new Rectangle();
      }
      rectangle.copyFrom(this);
      return rectangle;
    }
    containsRect(rectangle) {
      if (this.width <= 0 || this.height <= 0) return false;
      let left = rectangle.x;
      let top = rectangle.y;
      let right = rectangle.x + rectangle.width;
      let bottom = rectangle.y + rectangle.height;
      return (
        left >= this.x &&
        left < this.x + this.width &&
        top >= this.y &&
        top < this.y + this.height &&
        right >= this.x &&
        right <= this.x + this.width &&
        bottom >= this.y &&
        bottom <= this.y + this.height
      );
    }
    set(x, y, width, height) {
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      return this;
    }
    toString() {
      return `[pixi.js/math:Rectangle x=${this.x} y=${this.y} width=${this.width} height=${this.height}]`;
    }
  };
});
