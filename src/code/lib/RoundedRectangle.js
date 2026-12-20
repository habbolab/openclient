var isCornerWithinStroke;
var RoundedRectangle;
var initRoundedRectangle = __esm(() => {
  "use strict";

  initRectangle();
  isCornerWithinStroke = __name((i, e, t, r, a, s, o) => {
    let d = i - t;
    let c = e - r;
    let f = Math.sqrt(d * d + c * c);
    return f >= a - s && f <= a + o;
  }, "isCornerWithinStroke");
  RoundedRectangle = class RoundedRectangle {
    static {
      __name(this, "RoundedRectangle");
    }
    constructor(e = 0, t = 0, width = 0, height = 0, radius = 20) {
      this.type = "roundedRectangle";
      this.x = e;
      this.y = t;
      this.width = width;
      this.height = height;
      this.radius = radius;
    }
    getBounds(e) {
      if (!e) {
        e = new Rectangle();
      }
      e.x = this.x;
      e.y = this.y;
      e.width = this.width;
      e.height = this.height;
      return e;
    }
    clone() {
      return new RoundedRectangle(this.x, this.y, this.width, this.height, this.radius);
    }
    copyFrom(e) {
      this.x = e.x;
      this.y = e.y;
      this.width = e.width;
      this.height = e.height;
      this.radius = e.radius;
      return this;
    }
    copyTo(e) {
      e.copyFrom(this);
      return e;
    }
    contains(e, t) {
      if (this.width <= 0 || this.height <= 0) return false;
      if (e >= this.x && e <= this.x + this.width && t >= this.y && t <= this.y + this.height) {
        let r = Math.max(0, Math.min(this.radius, Math.min(this.width, this.height) / 2));
        if ((t >= this.y + r && t <= this.y + this.height - r) || (e >= this.x + r && e <= this.x + this.width - r))
          return true;
        let a = e - (this.x + r);
        let s = t - (this.y + r);
        let o = r * r;
        if (
          a * a + s * s <= o ||
          ((a = e - (this.x + this.width - r)), a * a + s * s <= o) ||
          ((s = t - (this.y + this.height - r)), a * a + s * s <= o) ||
          ((a = e - (this.x + r)), a * a + s * s <= o)
        )
          return true;
      }
      return false;
    }
    strokeContains(e, t, r, a = 0.5) {
      let { x: s, y: o, width: d, height: c, radius: f } = this;
      let l = r * (1 - a);
      let b = r - l;
      let _ = s + f;
      let u = o + f;
      let p = d - f * 2;
      let m = c - f * 2;
      let v = s + d;
      let w = o + c;
      return (((e >= s - l && e <= s + b) || (e >= v - b && e <= v + l)) && t >= u && t <= u + m) ||
        (((t >= o - l && t <= o + b) || (t >= w - b && t <= w + l)) && e >= _ && e <= _ + p)
        ? true
        : (e < _ && t < u && isCornerWithinStroke(e, t, _, u, f, b, l)) ||
            (e > v - f && t < u && isCornerWithinStroke(e, t, v - f, u, f, b, l)) ||
            (e > v - f && t > w - f && isCornerWithinStroke(e, t, v - f, w - f, f, b, l)) ||
            (e < _ && t > w - f && isCornerWithinStroke(e, t, _, w - f, f, b, l));
    }
    toString() {
      return `[pixi.js/math:RoundedRectangle x=${this.x} y=${this.y}width=${this.width} height=${this.height} radius=${this.radius}]`;
    }
  };
});
