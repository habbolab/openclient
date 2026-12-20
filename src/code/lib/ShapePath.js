var __j_r;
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
  __j_r = new Rectangle();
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
    moveTo(e, t) {
      this.startPoly(e, t);
      return this;
    }
    lineTo(e, t) {
      this._ensurePoly();
      let points = this._currentPoly.points;
      let a = points[points.length - 2];
      let s = points[points.length - 1];
      if (a !== e || s !== t) {
        points.push(e, t);
      }
      return this;
    }
    arc(e, t, r, a, s, o) {
      this._ensurePoly(false);
      let points = this._currentPoly.points;
      buildArc(points, e, t, r, a, s, o);
      return this;
    }
    arcTo(e, t, r, a, s) {
      this._ensurePoly();
      let points = this._currentPoly.points;
      buildArcTo(points, e, t, r, a, s);
      return this;
    }
    arcToSvg(e, t, r, a, s, o, d) {
      let points = this._currentPoly.points;
      buildArcToSvg(points, this._currentPoly.lastX, this._currentPoly.lastY, o, d, e, t, r, a, s);
      return this;
    }
    bezierCurveTo(e, t, r, a, s, o, d) {
      this._ensurePoly();
      let currentPoly = this._currentPoly;
      buildAdaptiveBezier(this._currentPoly.points, currentPoly.lastX, currentPoly.lastY, e, t, r, a, s, o, d);
      return this;
    }
    quadraticCurveTo(e, t, r, a, s) {
      this._ensurePoly();
      let currentPoly = this._currentPoly;
      buildAdaptiveQuadratic(this._currentPoly.points, currentPoly.lastX, currentPoly.lastY, e, t, r, a, s);
      return this;
    }
    closePath() {
      this.endPoly(true);
      return this;
    }
    addPath(e, t) {
      this.endPoly();
      if (t && !t.isIdentity()) {
        e = e.clone(true);
        e.transform(t);
      }
      let shapePrimitives = this.shapePrimitives;
      let length = shapePrimitives.length;
      for (let i = 0; i < e.instructions.length; i++) {
        let o = e.instructions[i];
        this[o.action](...o.data);
      }
      if (e.checkForHoles && shapePrimitives.length - length > 1) {
        let s = null;
        for (let o = length; o < shapePrimitives.length; o++) {
          let d = shapePrimitives[o];
          if (d.shape.type === "polygon") {
            let shape = d.shape;
            let shape2 = s?.shape;
            if (shape2 && shape2.containsPolygon(shape)) {
              if (!s.holes) {
                s.holes = [];
              }
              s.holes.push(d);
              shapePrimitives.copyWithin(o, o + 1);
              shapePrimitives.length--;
              o--;
            } else {
              s = d;
            }
          }
        }
      }
      return this;
    }
    finish(e = false) {
      this.endPoly(e);
    }
    rect(e, t, r, a, s) {
      this.drawShape(new Rectangle(e, t, r, a), s);
      return this;
    }
    circle(e, t, r, a) {
      this.drawShape(new Circle(e, t, r), a);
      return this;
    }
    poly(e, t, r) {
      let polygon = new Polygon(e);
      polygon.closePath = t;
      this.drawShape(polygon, r);
      return this;
    }
    regularPoly(e, t, r, a, s = 0, o) {
      a = Math.max(a | 0, 3);
      let d = (-1 * Math.PI) / 2 + s;
      let c = (Math.PI * 2) / a;
      let f = [];
      for (let i = 0; i < a; i++) {
        let b = d - i * c;
        f.push(e + r * Math.cos(b), t + r * Math.sin(b));
      }
      this.poly(f, true, o);
      return this;
    }
    roundPoly(e, t, r, a, s, o = 0, d) {
      a = Math.max(a | 0, 3);
      if (s <= 0) return this.regularPoly(e, t, r, a, o);
      let c = r * Math.sin(Math.PI / a) - 0.001;
      s = Math.min(s, c);
      let f = (-1 * Math.PI) / 2 + o;
      let l = (Math.PI * 2) / a;
      let b = ((a - 2) * Math.PI) / a / 2;
      for (let i = 0; i < a; i++) {
        let u = i * l + f;
        let p = e + r * Math.cos(u);
        let m = t + r * Math.sin(u);
        let v = u + Math.PI + b;
        let w = u - Math.PI - b;
        let I = p + s * Math.cos(v);
        let C = m + s * Math.sin(v);
        let W = p + s * Math.cos(w);
        let T = m + s * Math.sin(w);
        if (i === 0) {
          this.moveTo(I, C);
        } else {
          this.lineTo(I, C);
        }
        this.quadraticCurveTo(p, m, W, T, d);
      }
      return this.closePath();
    }
    roundShape(e, t, r = false, a) {
      return e.length < 3
        ? this
        : (r ? roundedShapeQuadraticCurve(this, e, t, a) : roundedShapeArc(this, e, t), this.closePath());
    }
    filletRect(e, t, r, a, s) {
      if (s === 0) return this.rect(e, t, r, a);
      let o = Math.min(r, a) / 2;
      let d = Math.min(o, Math.max(-o, s));
      let c = e + r;
      let f = t + a;
      let l = d < 0 ? -d : 0;
      let b = Math.abs(d);
      return this.moveTo(e, t + b)
        .arcTo(e + l, t + l, e + b, t, b)
        .lineTo(c - b, t)
        .arcTo(c - l, t + l, c, t + b, b)
        .lineTo(c, f - b)
        .arcTo(c - l, f - l, e + r - b, f, b)
        .lineTo(e + b, f)
        .arcTo(e + l, f - l, e, f - b, b)
        .closePath();
    }
    chamferRect(e, t, r, a, s, o) {
      if (s <= 0) return this.rect(e, t, r, a);
      let d = Math.min(s, Math.min(r, a) / 2);
      let c = e + r;
      let f = t + a;
      let l = [e + d, t, c - d, t, c, t + d, c, f - d, c - d, f, e + d, f, e, f - d, e, t + d];
      for (let i = l.length - 1; i >= 2; i -= 2)
        if (l[i] === l[i - 2] && l[i - 1] === l[i - 3]) {
          l.splice(i - 1, 2);
        }
      return this.poly(l, true, o);
    }
    ellipse(e, t, r, a, s) {
      this.drawShape(new Ellipse(e, t, r, a), s);
      return this;
    }
    roundRect(e, t, r, a, s, o) {
      this.drawShape(new RoundedRectangle(e, t, r, a, s), o);
      return this;
    }
    drawShape(shape, transform) {
      this.endPoly();
      this.shapePrimitives.push({ shape, transform });
      return this;
    }
    startPoly(e, t) {
      let r = this._currentPoly;
      if (r) {
        this.endPoly();
      }
      r = new Polygon();
      r.points.push(e, t);
      this._currentPoly = r;
      return this;
    }
    endPoly(e = false) {
      let currentPoly = this._currentPoly;
      if (currentPoly && currentPoly.points.length > 2) {
        currentPoly.closePath = e;
        this.shapePrimitives.push({ shape: currentPoly });
      }
      this._currentPoly = null;
      return this;
    }
    _ensurePoly(e = true) {
      if (!this._currentPoly && ((this._currentPoly = new Polygon()), e)) {
        let t = this.shapePrimitives[this.shapePrimitives.length - 1];
        if (t) {
          let r = t.shape.x;
          let a = t.shape.y;
          if (t.transform && !t.transform.isIdentity()) {
            let transform = t.transform;
            let o = r;
            r = transform.a * r + transform.c * a + transform.tx;
            a = transform.b * o + transform.d * a + transform.ty;
          }
          this._currentPoly.points.push(r, a);
        } else this._currentPoly.points.push(0, 0);
      }
    }
    buildPath() {
      let graphicsPath2D = this._graphicsPath2D;
      this.shapePrimitives.length = 0;
      this._currentPoly = null;
      for (let i = 0; i < graphicsPath2D.instructions.length; i++) {
        let r = graphicsPath2D.instructions[i];
        this[r.action](...r.data);
      }
      this.finish();
    }
    get bounds() {
      let bounds = this._bounds;
      bounds.clear();
      let shapePrimitives = this.shapePrimitives;
      for (let i = 0; i < shapePrimitives.length; i++) {
        let a = shapePrimitives[i];
        let bounds2 = a.shape.getBounds(__j_r);
        if (a.transform) {
          bounds.addRect(bounds2, a.transform);
        } else {
          bounds.addRect(bounds2);
        }
      }
      return bounds;
    }
  };
});
