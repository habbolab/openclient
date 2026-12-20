var Matrix;
var sharedTempMatrix;
var identityMatrix;
var initMatrix = __esm(() => {
  "use strict";

  initMathConst();
  initPoint();
  Matrix = class Matrix {
    static {
      __name(this, "Matrix");
    }
    constructor(a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0) {
      this.array = null;
      this.a = a;
      this.b = b;
      this.c = c;
      this.d = d;
      this.tx = tx;
      this.ty = ty;
    }
    fromArray(array) {
      this.a = array[0];
      this.b = array[1];
      this.c = array[3];
      this.d = array[4];
      this.tx = array[2];
      this.ty = array[5];
    }
    set(a, b, c, d, tx, ty) {
      this.a = a;
      this.b = b;
      this.c = c;
      this.d = d;
      this.tx = tx;
      this.ty = ty;
      return this;
    }
    toArray(transpose, out) {
      if (!this.array) {
        this.array = new Float32Array(9);
      }
      let array = out || this.array;
      if (transpose) {
        array[0] = this.a;
        array[1] = this.b;
        array[2] = 0;
        array[3] = this.c;
        array[4] = this.d;
        array[5] = 0;
        array[6] = this.tx;
        array[7] = this.ty;
        array[8] = 1;
      } else {
        array[0] = this.a;
        array[1] = this.c;
        array[2] = this.tx;
        array[3] = this.b;
        array[4] = this.d;
        array[5] = this.ty;
        array[6] = 0;
        array[7] = 0;
        array[8] = 1;
      }
      return array;
    }
    apply(position, newPosition) {
      newPosition = newPosition || new Point();
      let x = position.x;
      let y = position.y;
      newPosition.x = this.a * x + this.c * y + this.tx;
      newPosition.y = this.b * x + this.d * y + this.ty;
      return newPosition;
    }
    applyInverse(position, newPosition) {
      newPosition = newPosition || new Point();
      let a = this.a;
      let b = this.b;
      let c = this.c;
      let d = this.d;
      let tx = this.tx;
      let ty = this.ty;
      let id = 1 / (a * d + c * -b);
      let x = position.x;
      let y = position.y;
      newPosition.x = d * id * x + -c * id * y + (ty * c - tx * d) * id;
      newPosition.y = a * id * y + -b * id * x + (-ty * a + tx * b) * id;
      return newPosition;
    }
    translate(x, y) {
      this.tx += x;
      this.ty += y;
      return this;
    }
    scale(x, y) {
      this.a *= x;
      this.d *= y;
      this.c *= x;
      this.b *= y;
      this.tx *= x;
      this.ty *= y;
      return this;
    }
    rotate(angle) {
      let cos = Math.cos(angle);
      let sin = Math.sin(angle);
      let a1 = this.a;
      let c1 = this.c;
      let tx1 = this.tx;
      this.a = a1 * cos - this.b * sin;
      this.b = a1 * sin + this.b * cos;
      this.c = c1 * cos - this.d * sin;
      this.d = c1 * sin + this.d * cos;
      this.tx = tx1 * cos - this.ty * sin;
      this.ty = tx1 * sin + this.ty * cos;
      return this;
    }
    append(matrix) {
      let a = this.a;
      let b = this.b;
      let c = this.c;
      let d = this.d;
      this.a = matrix.a * a + matrix.b * c;
      this.b = matrix.a * b + matrix.b * d;
      this.c = matrix.c * a + matrix.d * c;
      this.d = matrix.c * b + matrix.d * d;
      this.tx = matrix.tx * a + matrix.ty * c + this.tx;
      this.ty = matrix.tx * b + matrix.ty * d + this.ty;
      return this;
    }
    appendFrom(matrixA, matrixB) {
      let a1 = matrixA.a;
      let b1 = matrixA.b;
      let c1 = matrixA.c;
      let d1 = matrixA.d;
      let tx1 = matrixA.tx;
      let ty1 = matrixA.ty;
      let a2 = matrixB.a;
      let b2 = matrixB.b;
      let c2 = matrixB.c;
      let d2 = matrixB.d;
      this.a = a1 * a2 + b1 * c2;
      this.b = a1 * b2 + b1 * d2;
      this.c = c1 * a2 + d1 * c2;
      this.d = c1 * b2 + d1 * d2;
      this.tx = tx1 * a2 + ty1 * c2 + matrixB.tx;
      this.ty = tx1 * b2 + ty1 * d2 + matrixB.ty;
      return this;
    }
    setTransform(x, y, pivotX, pivotY, scaleX, scaleY, rotation, skewX, skewY) {
      this.a = Math.cos(rotation + skewY) * scaleX;
      this.b = Math.sin(rotation + skewY) * scaleX;
      this.c = -Math.sin(rotation - skewX) * scaleY;
      this.d = Math.cos(rotation - skewX) * scaleY;
      this.tx = x - (pivotX * this.a + pivotY * this.c);
      this.ty = y - (pivotX * this.b + pivotY * this.d);
      return this;
    }
    prepend(matrix) {
      let tx = this.tx;
      if (matrix.a !== 1 || matrix.b !== 0 || matrix.c !== 0 || matrix.d !== 1) {
        let a = this.a;
        let c = this.c;
        this.a = a * matrix.a + this.b * matrix.c;
        this.b = a * matrix.b + this.b * matrix.d;
        this.c = c * matrix.a + this.d * matrix.c;
        this.d = c * matrix.b + this.d * matrix.d;
      }
      this.tx = tx * matrix.a + this.ty * matrix.c + matrix.tx;
      this.ty = tx * matrix.b + this.ty * matrix.d + matrix.ty;
      return this;
    }
    decompose(transform) {
      let a = this.a;
      let b = this.b;
      let c = this.c;
      let d = this.d;
      let pivot = transform.pivot;
      let skewX = -Math.atan2(-c, d);
      let skewY = Math.atan2(b, a);
      let delta = Math.abs(skewX + skewY);
      let scaleX = Math.sqrt(a * a + b * b);
      if (delta < 1e-5 || Math.abs(PI_2 - delta) < 1e-5) {
        transform.rotation = skewY;
        transform.skew.x = transform.skew.y = 0;
      } else {
        if (Math.abs(Math.PI - delta) < 1e-5) {
          transform.rotation = skewY - Math.PI;
          transform.skew.x = transform.skew.y = 0;
          scaleX = -scaleX;
        } else {
          transform.rotation = 0;
          transform.skew.x = skewX;
          transform.skew.y = skewY;
        }
      }
      transform.scale.x = scaleX;
      transform.scale.y = Math.sqrt(c * c + d * d);
      transform.position.x = this.tx + (pivot.x * a + pivot.y * c);
      transform.position.y = this.ty + (pivot.x * b + pivot.y * d);
      return transform;
    }
    invert() {
      let a = this.a;
      let b = this.b;
      let c = this.c;
      let d = this.d;
      let tx = this.tx;
      let determinant = a * d - b * c;
      this.a = d / determinant;
      this.b = -b / determinant;
      this.c = -c / determinant;
      this.d = a / determinant;
      this.tx = (c * this.ty - d * tx) / determinant;
      this.ty = -(a * this.ty - b * tx) / determinant;
      return this;
    }
    isIdentity() {
      return this.a === 1 && this.b === 0 && this.c === 0 && this.d === 1 && this.tx === 0 && this.ty === 0;
    }
    identity() {
      this.a = 1;
      this.b = 0;
      this.c = 0;
      this.d = 1;
      this.tx = 0;
      this.ty = 0;
      return this;
    }
    clone() {
      let matrix = new Matrix();
      matrix.a = this.a;
      matrix.b = this.b;
      matrix.c = this.c;
      matrix.d = this.d;
      matrix.tx = this.tx;
      matrix.ty = this.ty;
      return matrix;
    }
    copyTo(matrix) {
      matrix.a = this.a;
      matrix.b = this.b;
      matrix.c = this.c;
      matrix.d = this.d;
      matrix.tx = this.tx;
      matrix.ty = this.ty;
      return matrix;
    }
    copyFrom(matrix) {
      this.a = matrix.a;
      this.b = matrix.b;
      this.c = matrix.c;
      this.d = matrix.d;
      this.tx = matrix.tx;
      this.ty = matrix.ty;
      return this;
    }
    equals(matrix) {
      return (
        matrix.a === this.a &&
        matrix.b === this.b &&
        matrix.c === this.c &&
        matrix.d === this.d &&
        matrix.tx === this.tx &&
        matrix.ty === this.ty
      );
    }
    toString() {
      return `[pixi.js:Matrix a=${this.a} b=${this.b} c=${this.c} d=${this.d} tx=${this.tx} ty=${this.ty}]`;
    }
    static get IDENTITY() {
      return identityMatrix.identity();
    }
    static get shared() {
      return sharedTempMatrix.identity();
    }
  };
  sharedTempMatrix = new Matrix();
  identityMatrix = new Matrix();
});
