var polygonTempRect;
var polygonTempRect2;
var Polygon;
var initPolygon = __esm(() => {
  "use strict";

  initDeprecation();
  initGetOrientationOfPoints();
  initSquaredDistanceToLineSegment();
  initRectangle();
  Polygon = class Polygon {
    static {
      __name(this, "Polygon");
    }
    constructor(...e) {
      this.type = "polygon";
      let t = Array.isArray(e[0]) ? e[0] : e;
      if (typeof t[0] != "number") {
        let r = [];
        for (let i = 0, length = t.length; i < length; i++) r.push(t[i].x, t[i].y);
        t = r;
      }
      this.points = t;
      this.closePath = true;
    }
    isClockwise() {
      let e = 0;
      let points = this.points;
      let length = points.length;
      for (let i = 0; i < length; i += 2) {
        let s = points[i];
        let o = points[i + 1];
        let d = points[(i + 2) % length];
        let c = points[(i + 3) % length];
        e += (d - s) * (c + o);
      }
      return e < 0;
    }
    containsPolygon(e) {
      let bounds = this.getBounds(polygonTempRect);
      let bounds2 = e.getBounds(polygonTempRect2);
      if (!bounds.containsRect(bounds2)) return false;
      let points = e.points;
      for (let i = 0; i < points.length; i += 2) {
        let o = points[i];
        let d = points[i + 1];
        if (!this.contains(o, d)) return false;
      }
      return true;
    }
    clone() {
      let e = this.points.slice();
      let polygon = new Polygon(e);
      polygon.closePath = this.closePath;
      return polygon;
    }
    contains(e, t) {
      let r = false;
      let a = this.points.length / 2;
      for (let s = 0, o = a - 1; s < a; o = s++) {
        let d = this.points[s * 2];
        let c = this.points[s * 2 + 1];
        let f = this.points[o * 2];
        let l = this.points[o * 2 + 1];
        if (c > t != l > t && e < (f - d) * ((t - c) / (l - c)) + d) {
          r = !r;
        }
      }
      return r;
    }
    strokeContains(e, t, r, a = 0.5) {
      let { points: s } = this;
      let o = a === 0.5 ? a : (a - 0.5) * getOrientationOfPoints(s) + 0.5;
      let d = r * o;
      let c = r - d;
      let f = d * d;
      let l = c * c;
      let b = s.length - (this.closePath ? 0 : 2);
      for (let i = 0; i < b; i += 2) {
        let u = s[i];
        let p = s[i + 1];
        let m = s[(i + 2) % s.length];
        let v = s[(i + 3) % s.length];
        let w = squaredDistanceToLineSegment(e, t, u, p, m, v);
        let I = Math.sign((m - u) * (t - p) - (v - p) * (e - u));
        if (w <= (I < 0 ? f : l)) return true;
      }
      return false;
    }
    getBounds(e) {
      if (!e) {
        e = new Rectangle();
      }
      let points = this.points;
      let r = 1 / 0;
      let a = -1 / 0;
      let s = 1 / 0;
      let o = -1 / 0;
      for (let i = 0, length = points.length; i < length; i += 2) {
        let f = points[i];
        let l = points[i + 1];
        r = f < r ? f : r;
        a = f > a ? f : a;
        s = l < s ? l : s;
        o = l > o ? l : o;
      }
      e.x = r;
      e.width = a - r;
      e.y = s;
      e.height = o - s;
      return e;
    }
    copyFrom(e) {
      this.points = e.points.slice();
      this.closePath = e.closePath;
      return this;
    }
    copyTo(e) {
      e.copyFrom(this);
      return e;
    }
    toString() {
      return `[pixi.js/math:PolygoncloseStroke=${this.closePath}points=${this.points.reduce((e, t) => `${e}, ${t}`, "")}]`;
    }
    get lastX() {
      return this.points[this.points.length - 2];
    }
    get lastY() {
      return this.points[this.points.length - 1];
    }
    get x() {
      deprecation("8.11.0", "Polygon.lastX is deprecated, please use Polygon.lastX instead.");
      return this.points[this.points.length - 2];
    }
    get y() {
      deprecation("8.11.0", "Polygon.y is deprecated, please use Polygon.lastY instead.");
      return this.points[this.points.length - 1];
    }
    get startX() {
      return this.points[0];
    }
    get startY() {
      return this.points[1];
    }
  };
});
