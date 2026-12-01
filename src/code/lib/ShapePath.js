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
    constructor(e) {
      this.shapePrimitives = [];
      this._currentPoly = null;
      this._bounds = new Bounds();
      this._graphicsPath2D = e;
      this.signed = e.checkForHoles;
    }
    moveTo(e, t) {
      this.startPoly(e, t);
      return this;
    }
    lineTo(e, t) {
      this._ensurePoly();
      let r = this._currentPoly.points;
      let a = r[r.length - 2];
      let s = r[r.length - 1];
      if (a !== e || s !== t) {
        r.push(e, t);
      }
      return this;
    }
    arc(e, t, r, a, s, o) {
      this._ensurePoly(false);
      let d = this._currentPoly.points;
      buildArc(d, e, t, r, a, s, o);
      return this;
    }
    arcTo(e, t, r, a, s) {
      this._ensurePoly();
      let o = this._currentPoly.points;
      buildArcTo(o, e, t, r, a, s);
      return this;
    }
    arcToSvg(e, t, r, a, s, o, d) {
      let c = this._currentPoly.points;
      buildArcToSvg(c, this._currentPoly.lastX, this._currentPoly.lastY, o, d, e, t, r, a, s);
      return this;
    }
    bezierCurveTo(e, t, r, a, s, o, d) {
      this._ensurePoly();
      let c = this._currentPoly;
      buildAdaptiveBezier(this._currentPoly.points, c.lastX, c.lastY, e, t, r, a, s, o, d);
      return this;
    }
    quadraticCurveTo(e, t, r, a, s) {
      this._ensurePoly();
      let o = this._currentPoly;
      buildAdaptiveQuadratic(this._currentPoly.points, o.lastX, o.lastY, e, t, r, a, s);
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
      let r = this.shapePrimitives;
      let a = r.length;
      for (let s = 0; s < e.instructions.length; s++) {
        let o = e.instructions[s];
        this[o.action](...o.data);
      }
      if (e.checkForHoles && r.length - a > 1) {
        let s = null;
        for (let o = a; o < r.length; o++) {
          let d = r[o];
          if (d.shape.type === "polygon") {
            let c = d.shape;
            let f = s?.shape;
            if (f && f.containsPolygon(c)) {
              if (!s.holes) {
                s.holes = [];
              }
              s.holes.push(d);
              r.copyWithin(o, o + 1);
              r.length--;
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
      let a = new Polygon(e);
      a.closePath = t;
      this.drawShape(a, r);
      return this;
    }
    regularPoly(e, t, r, a, s = 0, o) {
      a = Math.max(a | 0, 3);
      let d = (-1 * Math.PI) / 2 + s;
      let c = (Math.PI * 2) / a;
      let f = [];
      for (let l = 0; l < a; l++) {
        let b = d - l * c;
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
      for (let _ = 0; _ < a; _++) {
        let u = _ * l + f;
        let p = e + r * Math.cos(u);
        let m = t + r * Math.sin(u);
        let v = u + Math.PI + b;
        let w = u - Math.PI - b;
        let I = p + s * Math.cos(v);
        let C = m + s * Math.sin(v);
        let E = p + s * Math.cos(w);
        let R = m + s * Math.sin(w);
        if (_ === 0) {
          this.moveTo(I, C);
        } else {
          this.lineTo(I, C);
        }
        this.quadraticCurveTo(p, m, E, R, d);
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
      for (let b = l.length - 1; b >= 2; b -= 2)
        if (l[b] === l[b - 2] && l[b - 1] === l[b - 3]) {
          l.splice(b - 1, 2);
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
    drawShape(e, t) {
      this.endPoly();
      this.shapePrimitives.push({ shape: e, transform: t });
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
      let t = this._currentPoly;
      if (t && t.points.length > 2) {
        t.closePath = e;
        this.shapePrimitives.push({ shape: t });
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
            let s = t.transform;
            let o = r;
            r = s.a * r + s.c * a + s.tx;
            a = s.b * o + s.d * a + s.ty;
          }
          this._currentPoly.points.push(r, a);
        } else this._currentPoly.points.push(0, 0);
      }
    }
    buildPath() {
      let e = this._graphicsPath2D;
      this.shapePrimitives.length = 0;
      this._currentPoly = null;
      for (let t = 0; t < e.instructions.length; t++) {
        let r = e.instructions[t];
        this[r.action](...r.data);
      }
      this.finish();
    }
    get bounds() {
      let e = this._bounds;
      e.clear();
      let t = this.shapePrimitives;
      for (let r = 0; r < t.length; r++) {
        let a = t[r];
        let s = a.shape.getBounds(__j_r);
        if (a.transform) {
          e.addRect(s, a.transform);
        } else {
          e.addRect(s);
        }
      }
      return e;
    }
  };
});
