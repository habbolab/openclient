var Ellipse;
var initEllipse = __esm(() => {
  "use strict";

  initRectangle();
  Ellipse = class Ellipse {
    static {
      __name(this, "Ellipse");
    }
    constructor(e = 0, t = 0, halfWidth = 0, halfHeight = 0) {
      this.type = "ellipse";
      this.x = e;
      this.y = t;
      this.halfWidth = halfWidth;
      this.halfHeight = halfHeight;
    }
    clone() {
      return new Ellipse(this.x, this.y, this.halfWidth, this.halfHeight);
    }
    contains(e, t) {
      if (this.halfWidth <= 0 || this.halfHeight <= 0) return false;
      let r = (e - this.x) / this.halfWidth;
      let a = (t - this.y) / this.halfHeight;
      r *= r;
      a *= a;
      return r + a <= 1;
    }
    strokeContains(e, t, r, a = 0.5) {
      let { halfWidth: s, halfHeight: o } = this;
      if (s <= 0 || o <= 0) return false;
      let d = r * (1 - a);
      let c = r - d;
      let f = s - c;
      let l = o - c;
      let b = s + d;
      let _ = o + d;
      let u = e - this.x;
      let p = t - this.y;
      return (u * u) / (b * b) + (p * p) / (_ * _) > 1
        ? false
        : f <= 0 || l <= 0
          ? true
          : (u * u) / (f * f) + (p * p) / (l * l) > 1;
    }
    getBounds(e) {
      if (!e) {
        e = new Rectangle();
      }
      e.x = this.x - this.halfWidth;
      e.y = this.y - this.halfHeight;
      e.width = this.halfWidth * 2;
      e.height = this.halfHeight * 2;
      return e;
    }
    copyFrom(e) {
      this.x = e.x;
      this.y = e.y;
      this.halfWidth = e.halfWidth;
      this.halfHeight = e.halfHeight;
      return this;
    }
    copyTo(e) {
      e.copyFrom(this);
      return e;
    }
    toString() {
      return `[pixi.js/math:Ellipse x=${this.x} y=${this.y} halfWidth=${this.halfWidth} halfHeight=${this.halfHeight}]`;
    }
  };
});
