var shapePathBoundsRectangle;
var ShapePath;
var initShapePath = __esm(() => {
  "use strict";

  initCircle();
  initEllipse();
  initPolygon();
  initRectangle();
  initRoundedRectangle();
  initBounds();
  initBuildAdaptiveBezier();
  initBuildAdaptiveQuadratic();
  initBuildArc();
  initBuildArcTo();
  initBuildArcToSvg();
  initRoundedShapeArc();
  shapePathBoundsRectangle = new Rectangle();
  ShapePath = class {
    static {
      __name(this, "ShapePath");
    }
    constructor(graphicsPath2D) {
      this.shapePrimitives = [];
      this._currentPoly = null;
      this._bounds = new Bounds();
      this._graphicsPath2D = graphicsPath2D;
      this.signed = graphicsPath2D.checkForHoles;
    }
    moveTo(x, y) {
      this.startPoly(x, y);
      return this;
    }
    lineTo(x, y) {
      this._ensurePoly();
      let points = this._currentPoly.points;
      let lastX = points[points.length - 2];
      let lastY = points[points.length - 1];
      if (lastX !== x || lastY !== y) {
        points.push(x, y);
      }
      return this;
    }
    arc(x, y, radius, startAngle, endAngle, counterclockwise) {
      this._ensurePoly(false);
      let points = this._currentPoly.points;
      buildArc(points, x, y, radius, startAngle, endAngle, counterclockwise);
      return this;
    }
    arcTo(x1, y1, x2, y2, radius) {
      this._ensurePoly();
      let points = this._currentPoly.points;
      buildArcTo(points, x1, y1, x2, y2, radius);
      return this;
    }
    arcToSvg(rx, ry, xAxisRotation, largeArcFlag, sweepFlag, x, y) {
      let points = this._currentPoly.points;
      buildArcToSvg(
        points,
        this._currentPoly.lastX,
        this._currentPoly.lastY,
        x,
        y,
        rx,
        ry,
        xAxisRotation,
        largeArcFlag,
        sweepFlag,
      );
      return this;
    }
    bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y, smoothness) {
      this._ensurePoly();
      let currentPoly = this._currentPoly;
      buildAdaptiveBezier(
        this._currentPoly.points,
        currentPoly.lastX,
        currentPoly.lastY,
        cp1x,
        cp1y,
        cp2x,
        cp2y,
        x,
        y,
        smoothness,
      );
      return this;
    }
    quadraticCurveTo(cpx, cpy, x, y, smoothing) {
      this._ensurePoly();
      let currentPoly = this._currentPoly;
      buildAdaptiveQuadratic(this._currentPoly.points, currentPoly.lastX, currentPoly.lastY, cpx, cpy, x, y, smoothing);
      return this;
    }
    closePath() {
      this.endPoly(true);
      return this;
    }
    addPath(path, transform) {
      this.endPoly();
      if (transform && !transform.isIdentity()) {
        path = path.clone(true);
        path.transform(transform);
      }
      let shapePrimitives = this.shapePrimitives;
      let length = shapePrimitives.length;
      for (let i = 0; i < path.instructions.length; i++) {
        let instruction = path.instructions[i];
        this[instruction.action](...instruction.data);
      }
      if (path.checkForHoles && shapePrimitives.length - length > 1) {
        let previousPolygon = null;
        for (let primitiveIndex = length; primitiveIndex < shapePrimitives.length; primitiveIndex++) {
          let primitive = shapePrimitives[primitiveIndex];
          if (primitive.shape.type === "polygon") {
            let shape = primitive.shape;
            let previousShape = previousPolygon?.shape;
            if (previousShape && previousShape.containsPolygon(shape)) {
              if (!previousPolygon.holes) {
                previousPolygon.holes = [];
              }
              previousPolygon.holes.push(primitive);
              shapePrimitives.copyWithin(primitiveIndex, primitiveIndex + 1);
              shapePrimitives.length--;
              primitiveIndex--;
            } else {
              previousPolygon = primitive;
            }
          }
        }
      }
      return this;
    }
    finish(closePath = false) {
      this.endPoly(closePath);
    }
    rect(x, y, width, height, transform) {
      this.drawShape(new Rectangle(x, y, width, height), transform);
      return this;
    }
    circle(x, y, radius, transform) {
      this.drawShape(new Circle(x, y, radius), transform);
      return this;
    }
    poly(points, closePath, transform) {
      let polygon = new Polygon(points);
      polygon.closePath = closePath;
      this.drawShape(polygon, transform);
      return this;
    }
    regularPoly(x, y, radius, sides, rotation = 0, transform) {
      sides = Math.max(sides | 0, 3);
      let startAngle = (-1 * Math.PI) / 2 + rotation;
      let angleStep = (Math.PI * 2) / sides;
      let points = [];
      for (let i = 0; i < sides; i++) {
        let angle = startAngle - i * angleStep;
        points.push(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
      }
      this.poly(points, true, transform);
      return this;
    }
    roundPoly(x, y, radius, sides, corner, rotation = 0, smoothness) {
      sides = Math.max(sides | 0, 3);
      if (corner <= 0) return this.regularPoly(x, y, radius, sides, rotation);
      let maxCorner = radius * Math.sin(Math.PI / sides) - 0.001;
      corner = Math.min(corner, maxCorner);
      let startAngle = (-1 * Math.PI) / 2 + rotation;
      let angleStep = (Math.PI * 2) / sides;
      let halfInteriorAngle = ((sides - 2) * Math.PI) / sides / 2;
      for (let i = 0; i < sides; i++) {
        let angle = i * angleStep + startAngle;
        let vertexX = x + radius * Math.cos(angle);
        let vertexY = y + radius * Math.sin(angle);
        let angleA = angle + Math.PI + halfInteriorAngle;
        let angleB = angle - Math.PI - halfInteriorAngle;
        let cornerStartX = vertexX + corner * Math.cos(angleA);
        let cornerStartY = vertexY + corner * Math.sin(angleA);
        let cornerEndX = vertexX + corner * Math.cos(angleB);
        let cornerEndY = vertexY + corner * Math.sin(angleB);
        if (i === 0) {
          this.moveTo(cornerStartX, cornerStartY);
        } else {
          this.lineTo(cornerStartX, cornerStartY);
        }
        this.quadraticCurveTo(vertexX, vertexY, cornerEndX, cornerEndY, smoothness);
      }
      return this.closePath();
    }
    roundShape(points, radius, useQuadratic = false, smoothness) {
      return points.length < 3
        ? this
        : (useQuadratic
            ? roundedShapeQuadraticCurve(this, points, radius, smoothness)
            : roundedShapeArc(this, points, radius),
          this.closePath());
    }
    filletRect(x, y, width, height, fillet) {
      if (fillet === 0) return this.rect(x, y, width, height);
      let maxRadius = Math.min(width, height) / 2;
      let radius = Math.min(maxRadius, Math.max(-maxRadius, fillet));
      let right = x + width;
      let bottom = y + height;
      let curveInset = radius < 0 ? -radius : 0;
      let cornerRadius = Math.abs(radius);
      return this.moveTo(x, y + cornerRadius)
        .arcTo(x + curveInset, y + curveInset, x + cornerRadius, y, cornerRadius)
        .lineTo(right - cornerRadius, y)
        .arcTo(right - curveInset, y + curveInset, right, y + cornerRadius, cornerRadius)
        .lineTo(right, bottom - cornerRadius)
        .arcTo(right - curveInset, bottom - curveInset, x + width - cornerRadius, bottom, cornerRadius)
        .lineTo(x + cornerRadius, bottom)
        .arcTo(x + curveInset, bottom - curveInset, x, bottom - cornerRadius, cornerRadius)
        .closePath();
    }
    chamferRect(x, y, width, height, chamfer, transform) {
      if (chamfer <= 0) return this.rect(x, y, width, height);
      let chamferSize = Math.min(chamfer, Math.min(width, height) / 2);
      let right = x + width;
      let bottom = y + height;
      let points = [
        x + chamferSize,
        y,
        right - chamferSize,
        y,
        right,
        y + chamferSize,
        right,
        bottom - chamferSize,
        right - chamferSize,
        bottom,
        x + chamferSize,
        bottom,
        x,
        bottom - chamferSize,
        x,
        y + chamferSize,
      ];
      for (let i = points.length - 1; i >= 2; i -= 2)
        if (points[i] === points[i - 2] && points[i - 1] === points[i - 3]) {
          points.splice(i - 1, 2);
        }
      return this.poly(points, true, transform);
    }
    ellipse(x, y, radiusX, radiusY, transform) {
      this.drawShape(new Ellipse(x, y, radiusX, radiusY), transform);
      return this;
    }
    roundRect(x, y, width, height, radius, transform) {
      this.drawShape(new RoundedRectangle(x, y, width, height, radius), transform);
      return this;
    }
    drawShape(shape, transform) {
      this.endPoly();
      this.shapePrimitives.push({ shape, transform });
      return this;
    }
    startPoly(x, y) {
      let polygon = this._currentPoly;
      if (polygon) {
        this.endPoly();
      }
      polygon = new Polygon();
      polygon.points.push(x, y);
      this._currentPoly = polygon;
      return this;
    }
    endPoly(closed = false) {
      let currentPoly = this._currentPoly;
      if (currentPoly && currentPoly.points.length > 2) {
        currentPoly.closePath = closed;
        this.shapePrimitives.push({ shape: currentPoly });
      }
      this._currentPoly = null;
      return this;
    }
    _ensurePoly(addStartPoint = true) {
      if (!this._currentPoly && ((this._currentPoly = new Polygon()), addStartPoint)) {
        let lastPrimitive = this.shapePrimitives[this.shapePrimitives.length - 1];
        if (lastPrimitive) {
          let x = lastPrimitive.shape.x;
          let y = lastPrimitive.shape.y;
          if (lastPrimitive.transform && !lastPrimitive.transform.isIdentity()) {
            let transform = lastPrimitive.transform;
            let previousX = x;
            x = transform.a * x + transform.c * y + transform.tx;
            y = transform.b * previousX + transform.d * y + transform.ty;
          }
          this._currentPoly.points.push(x, y);
        } else this._currentPoly.points.push(0, 0);
      }
    }
    buildPath() {
      let graphicsPath2D = this._graphicsPath2D;
      this.shapePrimitives.length = 0;
      this._currentPoly = null;
      for (let i = 0; i < graphicsPath2D.instructions.length; i++) {
        let instruction = graphicsPath2D.instructions[i];
        this[instruction.action](...instruction.data);
      }
      this.finish();
    }
    get bounds() {
      let bounds = this._bounds;
      bounds.clear();
      let shapePrimitives = this.shapePrimitives;
      for (let i = 0; i < shapePrimitives.length; i++) {
        let primitive = shapePrimitives[i];
        let primitiveBounds = primitive.shape.getBounds(shapePathBoundsRectangle);
        if (primitive.transform) {
          bounds.addRect(primitiveBounds, primitive.transform);
        } else {
          bounds.addRect(primitiveBounds);
        }
      }
      return bounds;
    }
  };
});
