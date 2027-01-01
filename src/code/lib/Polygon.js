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
    constructor(...args) {
      this.type = "polygon";
      let points = Array.isArray(args[0]) ? args[0] : args;
      if (typeof points[0] != "number") {
        let flatPoints = [];
        for (let i = 0, length = points.length; i < length; i++) flatPoints.push(points[i].x, points[i].y);
        points = flatPoints;
      }
      this.points = points;
      this.closePath = true;
    }
    isClockwise() {
      let sum = 0;
      let points = this.points;
      let length = points.length;
      for (let i = 0; i < length; i += 2) {
        let startX = points[i];
        let startY = points[i + 1];
        let endX = points[(i + 2) % length];
        let endY = points[(i + 3) % length];
        sum += (endX - startX) * (endY + startY);
      }
      return sum < 0;
    }
    containsPolygon(polygon) {
      let bounds = this.getBounds(polygonTempRect);
      let otherBounds = polygon.getBounds(polygonTempRect2);
      if (!bounds.containsRect(otherBounds)) return false;
      let points = polygon.points;
      for (let i = 0; i < points.length; i += 2) {
        let x = points[i];
        let y = points[i + 1];
        if (!this.contains(x, y)) return false;
      }
      return true;
    }
    clone() {
      let points = this.points.slice();
      let polygon = new Polygon(points);
      polygon.closePath = this.closePath;
      return polygon;
    }
    contains(x, y) {
      let inside = false;
      let pointCount = this.points.length / 2;
      for (let i = 0, j = pointCount - 1; i < pointCount; j = i++) {
        let currentX = this.points[i * 2];
        let currentY = this.points[i * 2 + 1];
        let previousX = this.points[j * 2];
        let previousY = this.points[j * 2 + 1];
        if (
          currentY > y != previousY > y &&
          x < (previousX - currentX) * ((y - currentY) / (previousY - currentY)) + currentX
        ) {
          inside = !inside;
        }
      }
      return inside;
    }
    strokeContains(x, y, width, alignment = 0.5) {
      let { points } = this;
      let alignmentRatio = alignment === 0.5 ? alignment : (alignment - 0.5) * getOrientationOfPoints(points) + 0.5;
      let innerWidth = width * alignmentRatio;
      let outerWidth = width - innerWidth;
      let innerWidthSquared = innerWidth * innerWidth;
      let outerWidthSquared = outerWidth * outerWidth;
      let end = points.length - (this.closePath ? 0 : 2);
      for (let i = 0; i < end; i += 2) {
        let startX = points[i];
        let startY = points[i + 1];
        let endX = points[(i + 2) % points.length];
        let endY = points[(i + 3) % points.length];
        let distanceSquared = squaredDistanceToLineSegment(x, y, startX, startY, endX, endY);
        let side = Math.sign((endX - startX) * (y - startY) - (endY - startY) * (x - startX));
        if (distanceSquared <= (side < 0 ? innerWidthSquared : outerWidthSquared)) return true;
      }
      return false;
    }
    getBounds(rectangle) {
      if (!rectangle) {
        rectangle = new Rectangle();
      }
      let points = this.points;
      if (points.length === 0) return rectangle.set(0, 0, 0, 0);
      let minX = 1 / 0;
      let maxX = -1 / 0;
      let minY = 1 / 0;
      let maxY = -1 / 0;
      for (let i = 0, length = points.length; i < length; i += 2) {
        let x = points[i];
        let y = points[i + 1];
        minX = x < minX ? x : minX;
        maxX = x > maxX ? x : maxX;
        minY = y < minY ? y : minY;
        maxY = y > maxY ? y : maxY;
      }
      rectangle.x = minX;
      rectangle.width = maxX - minX;
      rectangle.y = minY;
      rectangle.height = maxY - minY;
      return rectangle;
    }
    copyFrom(polygon) {
      this.points = polygon.points.slice();
      this.closePath = polygon.closePath;
      return this;
    }
    copyTo(polygon) {
      polygon.copyFrom(this);
      return polygon;
    }
    toString() {
      return `[pixi.js/math:PolygoncloseStroke=${this.closePath}points=${this.points.reduce((text, value) => `${text}, ${value}`, "")}]`;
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
