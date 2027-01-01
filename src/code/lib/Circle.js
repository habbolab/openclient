var Circle;
var initCircle = __esm(() => {
  "use strict";

  initRectangle();
  Circle = class Circle {
    static {
      __name(this, "Circle");
    }
    constructor(x = 0, y = 0, radius = 0) {
      this.type = "circle";
      this.x = x;
      this.y = y;
      this.radius = radius;
    }
    clone() {
      return new Circle(this.x, this.y, this.radius);
    }
    contains(x, y) {
      if (this.radius <= 0) return false;
      let radiusSquared = this.radius * this.radius;
      let dx = this.x - x;
      let dy = this.y - y;
      dx *= dx;
      dy *= dy;
      return dx + dy <= radiusSquared;
    }
    strokeContains(x, y, width, alignment = 0.5) {
      if (this.radius === 0) return false;
      let dx = this.x - x;
      let dy = this.y - y;
      let radius = this.radius;
      let innerWidth = (1 - alignment) * width;
      let innerRadius = radius - (width - innerWidth);
      let distance = Math.sqrt(dx * dx + dy * dy);
      return distance <= radius + innerWidth && (innerRadius <= 0 || distance > innerRadius);
    }
    getBounds(out) {
      if (!out) {
        out = new Rectangle();
      }
      out.x = this.x - this.radius;
      out.y = this.y - this.radius;
      out.width = this.radius * 2;
      out.height = this.radius * 2;
      return out;
    }
    copyFrom(circle) {
      this.x = circle.x;
      this.y = circle.y;
      this.radius = circle.radius;
      return this;
    }
    copyTo(circle) {
      circle.copyFrom(this);
      return circle;
    }
    toString() {
      return `[pixi.js/math:Circle x=${this.x} y=${this.y} radius=${this.radius}]`;
    }
  };
});
