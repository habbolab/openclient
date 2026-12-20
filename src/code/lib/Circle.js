var Circle;
var initCircle = __esm(() => {
  "use strict";

  initRectangle();
  Circle = class Circle {
    static {
      __name(this, "Circle");
    }
    constructor(e = 0, t = 0, radius = 0) {
      this.type = "circle";
      this.x = e;
      this.y = t;
      this.radius = radius;
    }
    clone() {
      return new Circle(this.x, this.y, this.radius);
    }
    contains(e, t) {
      if (this.radius <= 0) return false;
      let r = this.radius * this.radius;
      let a = this.x - e;
      let s = this.y - t;
      a *= a;
      s *= s;
      return a + s <= r;
    }
    strokeContains(e, t, r, a = 0.5) {
      if (this.radius === 0) return false;
      let s = this.x - e;
      let o = this.y - t;
      let radius = this.radius;
      let c = (1 - a) * r;
      let f = Math.sqrt(s * s + o * o);
      return f <= radius + c && f > radius - (r - c);
    }
    getBounds(e) {
      if (!e) {
        e = new Rectangle();
      }
      e.x = this.x - this.radius;
      e.y = this.y - this.radius;
      e.width = this.radius * 2;
      e.height = this.radius * 2;
      return e;
    }
    copyFrom(e) {
      this.x = e.x;
      this.y = e.y;
      this.radius = e.radius;
      return this;
    }
    copyTo(e) {
      e.copyFrom(this);
      return e;
    }
    toString() {
      return `[pixi.js/math:Circle x=${this.x} y=${this.y} radius=${this.radius}]`;
    }
  };
});
