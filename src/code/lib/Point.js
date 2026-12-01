var Point;
var pointTempPoint;
var initPoint = __esm(() => {
  "use strict";

  Point = class Point {
    static {
      __name(this, "Point");
    }
    constructor(e = 0, t = 0) {
      this.x = 0;
      this.y = 0;
      this.x = e;
      this.y = t;
    }
    clone() {
      return new Point(this.x, this.y);
    }
    copyFrom(e) {
      this.set(e.x, e.y);
      return this;
    }
    copyTo(e) {
      e.set(this.x, this.y);
      return e;
    }
    equals(e) {
      return e.x === this.x && e.y === this.y;
    }
    set(e = 0, t = e) {
      this.x = e;
      this.y = t;
      return this;
    }
    toString() {
      return `[pixi.js/math:Point x=${this.x} y=${this.y}]`;
    }
    static get shared() {
      pointTempPoint.x = 0;
      pointTempPoint.y = 0;
      return pointTempPoint;
    }
  };
  pointTempPoint = new Point();
});
