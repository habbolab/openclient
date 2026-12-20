var Point;
var pointTempPoint;
var initPoint = __esm(() => {
  "use strict";

  Point = class Point {
    static {
      __name(this, "Point");
    }
    constructor(x = 0, y = 0) {
      this.x = 0;
      this.y = 0;
      this.x = x;
      this.y = y;
    }
    clone() {
      return new Point(this.x, this.y);
    }
    copyFrom(point) {
      this.set(point.x, point.y);
      return this;
    }
    copyTo(point) {
      point.set(this.x, this.y);
      return point;
    }
    equals(point) {
      return point.x === this.x && point.y === this.y;
    }
    set(x = 0, y = x) {
      this.x = x;
      this.y = y;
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
