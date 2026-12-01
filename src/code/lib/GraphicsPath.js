function adjustTransform(i, e) {
  return i ? i.prepend(e) : e.clone();
}
var GraphicsPath;
var initGraphicsPath = __esm(() => {
  "use strict";

  initPoint();
  initUid();
  initWarn();
  initParseSVGPath();
  initShapePath();
  GraphicsPath = class GraphicsPath {
    static {
      __name(this, "GraphicsPath");
    }
    constructor(e, t = false) {
      this.instructions = [];
      this.uid = uid("graphicsPath");
      this._dirty = true;
      this.checkForHoles = t;
      if (typeof e == "string") {
        parseSVGPath(e, this);
      } else {
        this.instructions = e?.slice() ?? [];
      }
    }
    get shapePath() {
      if (!this._shapePath) {
        this._shapePath = new ShapePath(this);
      }
      if (this._dirty) {
        this._dirty = false;
        this._shapePath.buildPath();
      }
      return this._shapePath;
    }
    addPath(e, t) {
      e = e.clone();
      this.instructions.push({ action: "addPath", data: [e, t] });
      this._dirty = true;
      return this;
    }
    arc(...e) {
      this.instructions.push({ action: "arc", data: e });
      this._dirty = true;
      return this;
    }
    arcTo(...e) {
      this.instructions.push({ action: "arcTo", data: e });
      this._dirty = true;
      return this;
    }
    arcToSvg(...e) {
      this.instructions.push({ action: "arcToSvg", data: e });
      this._dirty = true;
      return this;
    }
    bezierCurveTo(...e) {
      this.instructions.push({ action: "bezierCurveTo", data: e });
      this._dirty = true;
      return this;
    }
    bezierCurveToShort(e, t, r, a, s) {
      let o = this.instructions[this.instructions.length - 1];
      let d = this.getLastPoint(Point.shared);
      let c = 0;
      let f = 0;
      if (!o || o.action !== "bezierCurveTo") {
        c = d.x;
        f = d.y;
      } else {
        c = o.data[2];
        f = o.data[3];
        let l = d.x;
        let b = d.y;
        c = l + (l - c);
        f = b + (b - f);
      }
      this.instructions.push({ action: "bezierCurveTo", data: [c, f, e, t, r, a, s] });
      this._dirty = true;
      return this;
    }
    closePath() {
      this.instructions.push({ action: "closePath", data: [] });
      this._dirty = true;
      return this;
    }
    ellipse(...e) {
      this.instructions.push({ action: "ellipse", data: e });
      this._dirty = true;
      return this;
    }
    lineTo(...e) {
      this.instructions.push({ action: "lineTo", data: e });
      this._dirty = true;
      return this;
    }
    moveTo(...e) {
      this.instructions.push({ action: "moveTo", data: e });
      return this;
    }
    quadraticCurveTo(...e) {
      this.instructions.push({ action: "quadraticCurveTo", data: e });
      this._dirty = true;
      return this;
    }
    quadraticCurveToShort(e, t, r) {
      let a = this.instructions[this.instructions.length - 1];
      let s = this.getLastPoint(Point.shared);
      let o = 0;
      let d = 0;
      if (!a || a.action !== "quadraticCurveTo") {
        o = s.x;
        d = s.y;
      } else {
        o = a.data[0];
        d = a.data[1];
        let c = s.x;
        let f = s.y;
        o = c + (c - o);
        d = f + (f - d);
      }
      this.instructions.push({ action: "quadraticCurveTo", data: [o, d, e, t, r] });
      this._dirty = true;
      return this;
    }
    rect(e, t, r, a, s) {
      this.instructions.push({ action: "rect", data: [e, t, r, a, s] });
      this._dirty = true;
      return this;
    }
    circle(e, t, r, a) {
      this.instructions.push({ action: "circle", data: [e, t, r, a] });
      this._dirty = true;
      return this;
    }
    roundRect(...e) {
      this.instructions.push({ action: "roundRect", data: e });
      this._dirty = true;
      return this;
    }
    poly(...e) {
      this.instructions.push({ action: "poly", data: e });
      this._dirty = true;
      return this;
    }
    regularPoly(...e) {
      this.instructions.push({ action: "regularPoly", data: e });
      this._dirty = true;
      return this;
    }
    roundPoly(...e) {
      this.instructions.push({ action: "roundPoly", data: e });
      this._dirty = true;
      return this;
    }
    roundShape(...e) {
      this.instructions.push({ action: "roundShape", data: e });
      this._dirty = true;
      return this;
    }
    filletRect(...e) {
      this.instructions.push({ action: "filletRect", data: e });
      this._dirty = true;
      return this;
    }
    chamferRect(...e) {
      this.instructions.push({ action: "chamferRect", data: e });
      this._dirty = true;
      return this;
    }
    star(e, t, r, a, s, o, d) {
      if (!s) {
        s = a / 2;
      }
      let c = (-1 * Math.PI) / 2 + o;
      let f = r * 2;
      let l = (Math.PI * 2) / f;
      let b = [];
      for (let _ = 0; _ < f; _++) {
        let u = _ % 2 ? s : a;
        let p = _ * l + c;
        b.push(e + u * Math.cos(p), t + u * Math.sin(p));
      }
      this.poly(b, true, d);
      return this;
    }
    clone(e = false) {
      let t = new GraphicsPath();
      t.checkForHoles = this.checkForHoles;
      if (!e) t.instructions = this.instructions.slice();
      else
        for (let r = 0; r < this.instructions.length; r++) {
          let a = this.instructions[r];
          t.instructions.push({ action: a.action, data: a.data.slice() });
        }
      return t;
    }
    clear() {
      this.instructions.length = 0;
      this._dirty = true;
      return this;
    }
    transform(e) {
      if (e.isIdentity()) return this;
      let t = e.a;
      let r = e.b;
      let a = e.c;
      let s = e.d;
      let o = e.tx;
      let d = e.ty;
      let c = 0;
      let f = 0;
      let l = 0;
      let b = 0;
      let _ = 0;
      let u = 0;
      let p = 0;
      let m = 0;
      for (let v = 0; v < this.instructions.length; v++) {
        let w = this.instructions[v];
        let I = w.data;
        switch (w.action) {
          case "moveTo":
          case "lineTo":
            c = I[0];
            f = I[1];
            I[0] = t * c + a * f + o;
            I[1] = r * c + s * f + d;
            break;
          case "bezierCurveTo":
            l = I[0];
            b = I[1];
            _ = I[2];
            u = I[3];
            c = I[4];
            f = I[5];
            I[0] = t * l + a * b + o;
            I[1] = r * l + s * b + d;
            I[2] = t * _ + a * u + o;
            I[3] = r * _ + s * u + d;
            I[4] = t * c + a * f + o;
            I[5] = r * c + s * f + d;
            break;
          case "quadraticCurveTo":
            l = I[0];
            b = I[1];
            c = I[2];
            f = I[3];
            I[0] = t * l + a * b + o;
            I[1] = r * l + s * b + d;
            I[2] = t * c + a * f + o;
            I[3] = r * c + s * f + d;
            break;
          case "arcToSvg":
            c = I[5];
            f = I[6];
            p = I[0];
            m = I[1];
            I[0] = t * p + a * m;
            I[1] = r * p + s * m;
            I[5] = t * c + a * f + o;
            I[6] = r * c + s * f + d;
            break;
          case "circle":
            I[4] = adjustTransform(I[3], e);
            break;
          case "rect":
            I[4] = adjustTransform(I[4], e);
            break;
          case "ellipse":
            I[8] = adjustTransform(I[8], e);
            break;
          case "roundRect":
            I[5] = adjustTransform(I[5], e);
            break;
          case "addPath":
            I[0].transform(e);
            break;
          case "poly":
            I[2] = adjustTransform(I[2], e);
            break;
          case "regularPoly":
          case "chamferRect":
            I[5] = adjustTransform(I[5], e);
            break;
          case "closePath":
            break;
          default:
            warn("unknown transform action", w.action);
            break;
        }
      }
      this._dirty = true;
      return this;
    }
    get bounds() {
      return this.shapePath.bounds;
    }
    getLastPoint(e) {
      let t = this.instructions.length - 1;
      let r = this.instructions[t];
      if (!r) {
        e.x = 0;
        e.y = 0;
        return e;
      }
      for (; r.action === "closePath";) {
        t--;
        if (t < 0) {
          e.x = 0;
          e.y = 0;
          return e;
        }
        r = this.instructions[t];
      }
      switch (r.action) {
        case "moveTo":
        case "lineTo":
          e.x = r.data[0];
          e.y = r.data[1];
          break;
        case "quadraticCurveTo":
          e.x = r.data[2];
          e.y = r.data[3];
          break;
        case "bezierCurveTo":
          e.x = r.data[4];
          e.y = r.data[5];
          break;
        case "arc":
        case "arcToSvg":
          e.x = r.data[5];
          e.y = r.data[6];
          break;
        case "addPath":
          r.data[0].getLastPoint(e);
          break;
      }
      return e;
    }
  };
  __name(adjustTransform, "adjustTransform");
});
