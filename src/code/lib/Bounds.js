var defaultMatrix;
var Bounds;
var initBounds = __esm(() => {
  "use strict";

  initMatrix();
  initRectangle();
  defaultMatrix = new Matrix();
  Bounds = class Bounds {
    static {
      __name(this, "Bounds");
    }
    constructor(minX = 1 / 0, minY = 1 / 0, maxX = -1 / 0, maxY = -1 / 0) {
      this.minX = 1 / 0;
      this.minY = 1 / 0;
      this.maxX = -1 / 0;
      this.maxY = -1 / 0;
      this.matrix = defaultMatrix;
      this.minX = minX;
      this.minY = minY;
      this.maxX = maxX;
      this.maxY = maxY;
    }
    isEmpty() {
      return this.minX > this.maxX || this.minY > this.maxY;
    }
    get rectangle() {
      if (!this._rectangle) {
        this._rectangle = new Rectangle();
      }
      let rectangle = this._rectangle;
      if (this.minX > this.maxX || this.minY > this.maxY) {
        rectangle.x = 0;
        rectangle.y = 0;
        rectangle.width = 0;
        rectangle.height = 0;
      } else {
        rectangle.copyFromBounds(this);
      }
      return rectangle;
    }
    clear() {
      this.minX = 1 / 0;
      this.minY = 1 / 0;
      this.maxX = -1 / 0;
      this.maxY = -1 / 0;
      this.matrix = defaultMatrix;
      return this;
    }
    set(minX, minY, maxX, maxY) {
      this.minX = minX;
      this.minY = minY;
      this.maxX = maxX;
      this.maxY = maxY;
    }
    addFrame(left, top, right, bottom, matrix) {
      if (!matrix) {
        matrix = this.matrix;
      }
      let matrixA = matrix.a;
      let matrixB = matrix.b;
      let matrixC = matrix.c;
      let matrixD = matrix.d;
      let matrixTx = matrix.tx;
      let matrixTy = matrix.ty;
      let minX = this.minX;
      let minY = this.minY;
      let maxX = this.maxX;
      let maxY = this.maxY;
      let x = matrixA * left + matrixC * top + matrixTx;
      let y = matrixB * left + matrixD * top + matrixTy;
      if (x < minX) {
        minX = x;
      }
      if (y < minY) {
        minY = y;
      }
      if (x > maxX) {
        maxX = x;
      }
      if (y > maxY) {
        maxY = y;
      }
      x = matrixA * right + matrixC * top + matrixTx;
      y = matrixB * right + matrixD * top + matrixTy;
      if (x < minX) {
        minX = x;
      }
      if (y < minY) {
        minY = y;
      }
      if (x > maxX) {
        maxX = x;
      }
      if (y > maxY) {
        maxY = y;
      }
      x = matrixA * left + matrixC * bottom + matrixTx;
      y = matrixB * left + matrixD * bottom + matrixTy;
      if (x < minX) {
        minX = x;
      }
      if (y < minY) {
        minY = y;
      }
      if (x > maxX) {
        maxX = x;
      }
      if (y > maxY) {
        maxY = y;
      }
      x = matrixA * right + matrixC * bottom + matrixTx;
      y = matrixB * right + matrixD * bottom + matrixTy;
      if (x < minX) {
        minX = x;
      }
      if (y < minY) {
        minY = y;
      }
      if (x > maxX) {
        maxX = x;
      }
      if (y > maxY) {
        maxY = y;
      }
      this.minX = minX;
      this.minY = minY;
      this.maxX = maxX;
      this.maxY = maxY;
    }
    addRect(rectangle, matrix) {
      this.addFrame(rectangle.x, rectangle.y, rectangle.x + rectangle.width, rectangle.y + rectangle.height, matrix);
    }
    addBounds(bounds, matrix) {
      this.addFrame(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY, matrix);
    }
    addBoundsMask(mask) {
      this.minX = this.minX > mask.minX ? this.minX : mask.minX;
      this.minY = this.minY > mask.minY ? this.minY : mask.minY;
      this.maxX = this.maxX < mask.maxX ? this.maxX : mask.maxX;
      this.maxY = this.maxY < mask.maxY ? this.maxY : mask.maxY;
    }
    applyMatrix(matrix) {
      let minX = this.minX;
      let minY = this.minY;
      let maxX = this.maxX;
      let maxY = this.maxY;
      let { a: matrixA, b: matrixB, c: matrixC, d: matrixD, tx: matrixTx, ty: matrixTy } = matrix;
      let x = matrixA * minX + matrixC * minY + matrixTx;
      let y = matrixB * minX + matrixD * minY + matrixTy;
      this.minX = x;
      this.minY = y;
      this.maxX = x;
      this.maxY = y;
      x = matrixA * maxX + matrixC * minY + matrixTx;
      y = matrixB * maxX + matrixD * minY + matrixTy;
      this.minX = x < this.minX ? x : this.minX;
      this.minY = y < this.minY ? y : this.minY;
      this.maxX = x > this.maxX ? x : this.maxX;
      this.maxY = y > this.maxY ? y : this.maxY;
      x = matrixA * minX + matrixC * maxY + matrixTx;
      y = matrixB * minX + matrixD * maxY + matrixTy;
      this.minX = x < this.minX ? x : this.minX;
      this.minY = y < this.minY ? y : this.minY;
      this.maxX = x > this.maxX ? x : this.maxX;
      this.maxY = y > this.maxY ? y : this.maxY;
      x = matrixA * maxX + matrixC * maxY + matrixTx;
      y = matrixB * maxX + matrixD * maxY + matrixTy;
      this.minX = x < this.minX ? x : this.minX;
      this.minY = y < this.minY ? y : this.minY;
      this.maxX = x > this.maxX ? x : this.maxX;
      this.maxY = y > this.maxY ? y : this.maxY;
    }
    fit(rectangle) {
      if (this.minX < rectangle.left) {
        this.minX = rectangle.left;
      }
      if (this.maxX > rectangle.right) {
        this.maxX = rectangle.right;
      }
      if (this.minY < rectangle.top) {
        this.minY = rectangle.top;
      }
      if (this.maxY > rectangle.bottom) {
        this.maxY = rectangle.bottom;
      }
      return this;
    }
    fitBounds(minX, maxX, minY, maxY) {
      if (this.minX < minX) {
        this.minX = minX;
      }
      if (this.maxX > maxX) {
        this.maxX = maxX;
      }
      if (this.minY < minY) {
        this.minY = minY;
      }
      if (this.maxY > maxY) {
        this.maxY = maxY;
      }
      return this;
    }
    pad(paddingX, paddingY = paddingX) {
      this.minX -= paddingX;
      this.maxX += paddingX;
      this.minY -= paddingY;
      this.maxY += paddingY;
      return this;
    }
    ceil() {
      this.minX = Math.floor(this.minX);
      this.minY = Math.floor(this.minY);
      this.maxX = Math.ceil(this.maxX);
      this.maxY = Math.ceil(this.maxY);
      return this;
    }
    clone() {
      return new Bounds(this.minX, this.minY, this.maxX, this.maxY);
    }
    scale(scaleX, scaleY = scaleX) {
      this.minX *= scaleX;
      this.minY *= scaleY;
      this.maxX *= scaleX;
      this.maxY *= scaleY;
      return this;
    }
    get x() {
      return this.minX;
    }
    set x(minX) {
      let width = this.maxX - this.minX;
      this.minX = minX;
      this.maxX = minX + width;
    }
    get y() {
      return this.minY;
    }
    set y(minY) {
      let height = this.maxY - this.minY;
      this.minY = minY;
      this.maxY = minY + height;
    }
    get width() {
      return this.maxX - this.minX;
    }
    set width(width) {
      this.maxX = this.minX + width;
    }
    get height() {
      return this.maxY - this.minY;
    }
    set height(height) {
      this.maxY = this.minY + height;
    }
    get left() {
      return this.minX;
    }
    get right() {
      return this.maxX;
    }
    get top() {
      return this.minY;
    }
    get bottom() {
      return this.maxY;
    }
    get isPositive() {
      return this.maxX - this.minX > 0 && this.maxY - this.minY > 0;
    }
    get isValid() {
      return this.minX + this.minY !== 1 / 0;
    }
    addVertexData(vertices, beginOffset, endOffset, matrix) {
      let minX = this.minX;
      let minY = this.minY;
      let maxX = this.maxX;
      let maxY = this.maxY;
      if (!matrix) {
        matrix = this.matrix;
      }
      let matrixA = matrix.a;
      let matrixB = matrix.b;
      let matrixC = matrix.c;
      let matrixD = matrix.d;
      let matrixTx = matrix.tx;
      let matrixTy = matrix.ty;
      for (let i = beginOffset; i < endOffset; i += 2) {
        let x = vertices[i];
        let y = vertices[i + 1];
        let transformedX = matrixA * x + matrixC * y + matrixTx;
        let transformedY = matrixB * x + matrixD * y + matrixTy;
        minX = transformedX < minX ? transformedX : minX;
        minY = transformedY < minY ? transformedY : minY;
        maxX = transformedX > maxX ? transformedX : maxX;
        maxY = transformedY > maxY ? transformedY : maxY;
      }
      this.minX = minX;
      this.minY = minY;
      this.maxX = maxX;
      this.maxY = maxY;
    }
    containsPoint(x, y) {
      return this.minX <= x && this.minY <= y && this.maxX >= x && this.maxY >= y;
    }
    toString() {
      return `[pixi.js:Bounds minX=${this.minX} minY=${this.minY} maxX=${this.maxX} maxY=${this.maxY} width=${this.width} height=${this.height}]`;
    }
    copyFrom(bounds) {
      this.minX = bounds.minX;
      this.minY = bounds.minY;
      this.maxX = bounds.maxX;
      this.maxY = bounds.maxY;
      return this;
    }
  };
});
