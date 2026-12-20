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
    constructor(e = 1, t = 0, r = 0, a = 1, s = 0, o = 0) {
      this.array = null;
      this.a = e;
      this.b = t;
      this.c = r;
      this.d = a;
      this.tx = s;
      this.ty = o;
    }
    fromArray(e) {
      this.a = e[0];
      this.b = e[1];
      this.c = e[3];
      this.d = e[4];
      this.tx = e[2];
      this.ty = e[5];
    }
    set(e, t, r, a, s, o) {
      this.a = e;
      this.b = t;
      this.c = r;
      this.d = a;
      this.tx = s;
      this.ty = o;
      return this;
    }
    toArray(e, t) {
      if (!this.array) {
        this.array = new Float32Array(9);
      }
      let r = t || this.array;
      if (e) {
        r[0] = this.a;
        r[1] = this.b;
        r[2] = 0;
        r[3] = this.c;
        r[4] = this.d;
        r[5] = 0;
        r[6] = this.tx;
        r[7] = this.ty;
        r[8] = 1;
      } else {
        r[0] = this.a;
        r[1] = this.c;
        r[2] = this.tx;
        r[3] = this.b;
        r[4] = this.d;
        r[5] = this.ty;
        r[6] = 0;
        r[7] = 0;
        r[8] = 1;
      }
      return r;
    }
    apply(e, t) {
      t = t || new Point();
      let r = e.x;
      let a = e.y;
      t.x = this.a * r + this.c * a + this.tx;
      t.y = this.b * r + this.d * a + this.ty;
      return t;
    }
    applyInverse(e, t) {
      t = t || new Point();
      let r = this.a;
      let a = this.b;
      let s = this.c;
      let o = this.d;
      let d = this.tx;
      let c = this.ty;
      let f = 1 / (r * o + s * -a);
      let l = e.x;
      let b = e.y;
      t.x = o * f * l + -s * f * b + (c * s - d * o) * f;
      t.y = r * f * b + -a * f * l + (-c * r + d * a) * f;
      return t;
    }
    translate(e, t) {
      this.tx += e;
      this.ty += t;
      return this;
    }
    scale(e, t) {
      this.a *= e;
      this.d *= t;
      this.c *= e;
      this.b *= t;
      this.tx *= e;
      this.ty *= t;
      return this;
    }
    rotate(e) {
      let t = Math.cos(e);
      let r = Math.sin(e);
      let a = this.a;
      let s = this.c;
      let o = this.tx;
      this.a = a * t - this.b * r;
      this.b = a * r + this.b * t;
      this.c = s * t - this.d * r;
      this.d = s * r + this.d * t;
      this.tx = o * t - this.ty * r;
      this.ty = o * r + this.ty * t;
      return this;
    }
    append(e) {
      let t = this.a;
      let r = this.b;
      let a = this.c;
      let s = this.d;
      this.a = e.a * t + e.b * a;
      this.b = e.a * r + e.b * s;
      this.c = e.c * t + e.d * a;
      this.d = e.c * r + e.d * s;
      this.tx = e.tx * t + e.ty * a + this.tx;
      this.ty = e.tx * r + e.ty * s + this.ty;
      return this;
    }
    appendFrom(e, t) {
      let r = e.a;
      let a = e.b;
      let s = e.c;
      let o = e.d;
      let d = e.tx;
      let c = e.ty;
      let f = t.a;
      let l = t.b;
      let b = t.c;
      let _ = t.d;
      this.a = r * f + a * b;
      this.b = r * l + a * _;
      this.c = s * f + o * b;
      this.d = s * l + o * _;
      this.tx = d * f + c * b + t.tx;
      this.ty = d * l + c * _ + t.ty;
      return this;
    }
    setTransform(e, t, r, a, s, o, d, c, f) {
      this.a = Math.cos(d + f) * s;
      this.b = Math.sin(d + f) * s;
      this.c = -Math.sin(d - c) * o;
      this.d = Math.cos(d - c) * o;
      this.tx = e - (r * this.a + a * this.c);
      this.ty = t - (r * this.b + a * this.d);
      return this;
    }
    prepend(e) {
      let t = this.tx;
      if (e.a !== 1 || e.b !== 0 || e.c !== 0 || e.d !== 1) {
        let r = this.a;
        let a = this.c;
        this.a = r * e.a + this.b * e.c;
        this.b = r * e.b + this.b * e.d;
        this.c = a * e.a + this.d * e.c;
        this.d = a * e.b + this.d * e.d;
      }
      this.tx = t * e.a + this.ty * e.c + e.tx;
      this.ty = t * e.b + this.ty * e.d + e.ty;
      return this;
    }
    decompose(e) {
      let t = this.a;
      let r = this.b;
      let a = this.c;
      let s = this.d;
      let pivot = e.pivot;
      let d = -Math.atan2(-a, s);
      let c = Math.atan2(r, t);
      let f = Math.abs(d + c);
      let l = Math.sqrt(t * t + r * r);
      if (f < 1e-5 || Math.abs(PI_2 - f) < 1e-5) {
        e.rotation = c;
        e.skew.x = e.skew.y = 0;
      } else {
        if (Math.abs(Math.PI - f) < 1e-5) {
          e.rotation = c - Math.PI;
          e.skew.x = e.skew.y = 0;
          l = -l;
        } else {
          e.rotation = 0;
          e.skew.x = d;
          e.skew.y = c;
        }
      }
      e.scale.x = l;
      e.scale.y = Math.sqrt(a * a + s * s);
      e.position.x = this.tx + (pivot.x * t + pivot.y * a);
      e.position.y = this.ty + (pivot.x * r + pivot.y * s);
      return e;
    }
    invert() {
      let e = this.a;
      let t = this.b;
      let r = this.c;
      let a = this.d;
      let s = this.tx;
      let o = e * a - t * r;
      this.a = a / o;
      this.b = -t / o;
      this.c = -r / o;
      this.d = e / o;
      this.tx = (r * this.ty - a * s) / o;
      this.ty = -(e * this.ty - t * s) / o;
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
    copyTo(e) {
      e.a = this.a;
      e.b = this.b;
      e.c = this.c;
      e.d = this.d;
      e.tx = this.tx;
      e.ty = this.ty;
      return e;
    }
    copyFrom(e) {
      this.a = e.a;
      this.b = e.b;
      this.c = e.c;
      this.d = e.d;
      this.tx = e.tx;
      this.ty = e.ty;
      return this;
    }
    equals(e) {
      return (
        e.a === this.a && e.b === this.b && e.c === this.c && e.d === this.d && e.tx === this.tx && e.ty === this.ty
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
