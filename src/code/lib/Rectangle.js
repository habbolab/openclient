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
    constructor(e = 0, t = 0, r = 0, a = 0) {
      this.type = "rectangle";
      this.x = Number(e);
      this.y = Number(t);
      this.width = Number(r);
      this.height = Number(a);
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
    copyFromBounds(e) {
      this.x = e.minX;
      this.y = e.minY;
      this.width = e.maxX - e.minX;
      this.height = e.maxY - e.minY;
      return this;
    }
    copyFrom(e) {
      this.x = e.x;
      this.y = e.y;
      this.width = e.width;
      this.height = e.height;
      return this;
    }
    copyTo(e) {
      e.copyFrom(this);
      return e;
    }
    contains(e, t) {
      return this.width <= 0 || this.height <= 0
        ? false
        : e >= this.x && e < this.x + this.width && t >= this.y && t < this.y + this.height;
    }
    strokeContains(e, t, r, a = 0.5) {
      let { width: s, height: o } = this;
      if (s <= 0 || o <= 0) return false;
      let d = this.x;
      let c = this.y;
      let f = r * (1 - a);
      let l = r - f;
      let b = d - f;
      let _ = d + s + f;
      let u = c - f;
      let p = c + o + f;
      let m = d + l;
      let v = d + s - l;
      let w = c + l;
      let I = c + o - l;
      return e >= b && e <= _ && t >= u && t <= p && !(e > m && e < v && t > w && t < I);
    }
    intersects(e, t) {
      if (!t) {
        let V = this.x < e.x ? e.x : this.x;
        if ((this.right > e.right ? e.right : this.right) <= V) return false;
        let X = this.y < e.y ? e.y : this.y;
        return (this.bottom > e.bottom ? e.bottom : this.bottom) > X;
      }
      let left = this.left;
      let right = this.right;
      let top = this.top;
      let bottom = this.bottom;
      if (right <= left || bottom <= top) return false;
      let d = rectangleTempPoints[0].set(e.left, e.top);
      let c = rectangleTempPoints[1].set(e.left, e.bottom);
      let f = rectangleTempPoints[2].set(e.right, e.top);
      let l = rectangleTempPoints[3].set(e.right, e.bottom);
      if (f.x <= d.x || c.y <= d.y) return false;
      let b = Math.sign(t.a * t.d - t.b * t.c);
      if (
        b === 0 ||
        (t.apply(d, d),
        t.apply(c, c),
        t.apply(f, f),
        t.apply(l, l),
        Math.max(d.x, c.x, f.x, l.x) <= left ||
          Math.min(d.x, c.x, f.x, l.x) >= right ||
          Math.max(d.y, c.y, f.y, l.y) <= top ||
          Math.min(d.y, c.y, f.y, l.y) >= bottom)
      )
        return false;
      let _ = b * (c.y - d.y);
      let u = b * (d.x - c.x);
      let p = _ * left + u * top;
      let m = _ * right + u * top;
      let v = _ * left + u * bottom;
      let w = _ * right + u * bottom;
      if (Math.max(p, m, v, w) <= _ * d.x + u * d.y || Math.min(p, m, v, w) >= _ * l.x + u * l.y) return false;
      let I = b * (d.y - f.y);
      let C = b * (f.x - d.x);
      let W = I * left + C * top;
      let T = I * right + C * top;
      let k = I * left + C * bottom;
      let S = I * right + C * bottom;
      return !(Math.max(W, T, k, S) <= I * d.x + C * d.y || Math.min(W, T, k, S) >= I * l.x + C * l.y);
    }
    pad(e = 0, t = e) {
      this.x -= e;
      this.y -= t;
      this.width += e * 2;
      this.height += t * 2;
      return this;
    }
    fit(e) {
      let t = Math.max(this.x, e.x);
      let r = Math.min(this.x + this.width, e.x + e.width);
      let a = Math.max(this.y, e.y);
      let s = Math.min(this.y + this.height, e.y + e.height);
      this.x = t;
      this.width = Math.max(r - t, 0);
      this.y = a;
      this.height = Math.max(s - a, 0);
      return this;
    }
    ceil(e = 1, t = 0.001) {
      let r = Math.ceil((this.x + this.width - t) * e) / e;
      let a = Math.ceil((this.y + this.height - t) * e) / e;
      this.x = Math.floor((this.x + t) * e) / e;
      this.y = Math.floor((this.y + t) * e) / e;
      this.width = r - this.x;
      this.height = a - this.y;
      return this;
    }
    scale(e, t = e) {
      this.x *= e;
      this.y *= t;
      this.width *= e;
      this.height *= t;
      return this;
    }
    enlarge(e) {
      let t = Math.min(this.x, e.x);
      let r = Math.max(this.x + this.width, e.x + e.width);
      let a = Math.min(this.y, e.y);
      let s = Math.max(this.y + this.height, e.y + e.height);
      this.x = t;
      this.width = r - t;
      this.y = a;
      this.height = s - a;
      return this;
    }
    getBounds(e) {
      if (!e) {
        e = new Rectangle();
      }
      e.copyFrom(this);
      return e;
    }
    containsRect(e) {
      if (this.width <= 0 || this.height <= 0) return false;
      let t = e.x;
      let r = e.y;
      let a = e.x + e.width;
      let s = e.y + e.height;
      return (
        t >= this.x &&
        t < this.x + this.width &&
        r >= this.y &&
        r < this.y + this.height &&
        a >= this.x &&
        a <= this.x + this.width &&
        s >= this.y &&
        s <= this.y + this.height
      );
    }
    set(e, t, width, height) {
      this.x = e;
      this.y = t;
      this.width = width;
      this.height = height;
      return this;
    }
    toString() {
      return `[pixi.js/math:Rectangle x=${this.x} y=${this.y} width=${this.width} height=${this.height}]`;
    }
  };
});
