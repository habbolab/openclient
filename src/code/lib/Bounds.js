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
    addFrame(e, t, r, a, s) {
      if (!s) {
        s = this.matrix;
      }
      let o = s.a;
      let d = s.b;
      let c = s.c;
      let f = s.d;
      let l = s.tx;
      let b = s.ty;
      let _ = this.minX;
      let u = this.minY;
      let p = this.maxX;
      let m = this.maxY;
      let v = o * e + c * t + l;
      let w = d * e + f * t + b;
      if (v < _) {
        _ = v;
      }
      if (w < u) {
        u = w;
      }
      if (v > p) {
        p = v;
      }
      if (w > m) {
        m = w;
      }
      v = o * r + c * t + l;
      w = d * r + f * t + b;
      if (v < _) {
        _ = v;
      }
      if (w < u) {
        u = w;
      }
      if (v > p) {
        p = v;
      }
      if (w > m) {
        m = w;
      }
      v = o * e + c * a + l;
      w = d * e + f * a + b;
      if (v < _) {
        _ = v;
      }
      if (w < u) {
        u = w;
      }
      if (v > p) {
        p = v;
      }
      if (w > m) {
        m = w;
      }
      v = o * r + c * a + l;
      w = d * r + f * a + b;
      if (v < _) {
        _ = v;
      }
      if (w < u) {
        u = w;
      }
      if (v > p) {
        p = v;
      }
      if (w > m) {
        m = w;
      }
      this.minX = _;
      this.minY = u;
      this.maxX = p;
      this.maxY = m;
    }
    addRect(e, t) {
      this.addFrame(e.x, e.y, e.x + e.width, e.y + e.height, t);
    }
    addBounds(e, t) {
      this.addFrame(e.minX, e.minY, e.maxX, e.maxY, t);
    }
    addBoundsMask(e) {
      this.minX = this.minX > e.minX ? this.minX : e.minX;
      this.minY = this.minY > e.minY ? this.minY : e.minY;
      this.maxX = this.maxX < e.maxX ? this.maxX : e.maxX;
      this.maxY = this.maxY < e.maxY ? this.maxY : e.maxY;
    }
    applyMatrix(e) {
      let minX = this.minX;
      let minY = this.minY;
      let maxX = this.maxX;
      let maxY = this.maxY;
      let { a: o, b: d, c, d: f, tx: l, ty: b } = e;
      let _ = o * minX + c * minY + l;
      let u = d * minX + f * minY + b;
      this.minX = _;
      this.minY = u;
      this.maxX = _;
      this.maxY = u;
      _ = o * maxX + c * minY + l;
      u = d * maxX + f * minY + b;
      this.minX = _ < this.minX ? _ : this.minX;
      this.minY = u < this.minY ? u : this.minY;
      this.maxX = _ > this.maxX ? _ : this.maxX;
      this.maxY = u > this.maxY ? u : this.maxY;
      _ = o * minX + c * maxY + l;
      u = d * minX + f * maxY + b;
      this.minX = _ < this.minX ? _ : this.minX;
      this.minY = u < this.minY ? u : this.minY;
      this.maxX = _ > this.maxX ? _ : this.maxX;
      this.maxY = u > this.maxY ? u : this.maxY;
      _ = o * maxX + c * maxY + l;
      u = d * maxX + f * maxY + b;
      this.minX = _ < this.minX ? _ : this.minX;
      this.minY = u < this.minY ? u : this.minY;
      this.maxX = _ > this.maxX ? _ : this.maxX;
      this.maxY = u > this.maxY ? u : this.maxY;
    }
    fit(e) {
      if (this.minX < e.left) {
        this.minX = e.left;
      }
      if (this.maxX > e.right) {
        this.maxX = e.right;
      }
      if (this.minY < e.top) {
        this.minY = e.top;
      }
      if (this.maxY > e.bottom) {
        this.maxY = e.bottom;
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
    pad(e, t = e) {
      this.minX -= e;
      this.maxX += e;
      this.minY -= t;
      this.maxY += t;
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
    scale(e, t = e) {
      this.minX *= e;
      this.minY *= t;
      this.maxX *= e;
      this.maxY *= t;
      return this;
    }
    get x() {
      return this.minX;
    }
    set x(minX) {
      let t = this.maxX - this.minX;
      this.minX = minX;
      this.maxX = minX + t;
    }
    get y() {
      return this.minY;
    }
    set y(minY) {
      let t = this.maxY - this.minY;
      this.minY = minY;
      this.maxY = minY + t;
    }
    get width() {
      return this.maxX - this.minX;
    }
    set width(e) {
      this.maxX = this.minX + e;
    }
    get height() {
      return this.maxY - this.minY;
    }
    set height(e) {
      this.maxY = this.minY + e;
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
    addVertexData(e, t, r, a) {
      let s = this.minX;
      let o = this.minY;
      let d = this.maxX;
      let c = this.maxY;
      if (!a) {
        a = this.matrix;
      }
      let f = a.a;
      let l = a.b;
      let b = a.c;
      let _ = a.d;
      let u = a.tx;
      let p = a.ty;
      for (let i = t; i < r; i += 2) {
        let v = e[i];
        let w = e[i + 1];
        let I = f * v + b * w + u;
        let C = l * v + _ * w + p;
        s = I < s ? I : s;
        o = C < o ? C : o;
        d = I > d ? I : d;
        c = C > c ? C : c;
      }
      this.minX = s;
      this.minY = o;
      this.maxX = d;
      this.maxY = c;
    }
    containsPoint(e, t) {
      return this.minX <= e && this.minY <= t && this.maxX >= e && this.maxY >= t;
    }
    toString() {
      return `[pixi.js:Bounds minX=${this.minX} minY=${this.minY} maxX=${this.maxX} maxY=${this.maxY} width=${this.width} height=${this.height}]`;
    }
    copyFrom(e) {
      this.minX = e.minX;
      this.minY = e.minY;
      this.maxX = e.maxX;
      this.maxY = e.maxY;
      return this;
    }
  };
});
