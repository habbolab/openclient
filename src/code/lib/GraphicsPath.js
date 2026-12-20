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
    constructor(e, checkForHoles = false) {
      this.instructions = [];
      this.uid = uid("graphicsPath");
      this._dirty = true;
      this.checkForHoles = checkForHoles;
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
      let lastPoint = this.getLastPoint(Point.shared);
      let c = 0;
      let f = 0;
      if (!o || o.action !== "bezierCurveTo") {
        c = lastPoint.x;
        f = lastPoint.y;
      } else {
        c = o.data[2];
        f = o.data[3];
        let l = lastPoint.x;
        let b = lastPoint.y;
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
      let lastPoint = this.getLastPoint(Point.shared);
      let o = 0;
      let d = 0;
      if (!a || a.action !== "quadraticCurveTo") {
        o = lastPoint.x;
        d = lastPoint.y;
      } else {
        o = a.data[0];
        d = a.data[1];
        let c = lastPoint.x;
        let f = lastPoint.y;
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
      for (let i = 0; i < f; i++) {
        let u = i % 2 ? s : a;
        let p = i * l + c;
        b.push(e + u * Math.cos(p), t + u * Math.sin(p));
      }
      this.poly(b, true, d);
      return this;
    }
    clone(e = false) {
      let graphicsPath = new GraphicsPath();
      graphicsPath.checkForHoles = this.checkForHoles;
      if (!e) graphicsPath.instructions = this.instructions.slice();
      else
        for (let i = 0; i < this.instructions.length; i++) {
          let a = this.instructions[i];
          graphicsPath.instructions.push({ action: a.action, data: a.data.slice() });
        }
      return graphicsPath;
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
      for (let i = 0; i < this.instructions.length; i++) {
        let w = this.instructions[i];
        let data = w.data;
        switch (w.action) {
          case "moveTo":
          case "lineTo":
            c = data[0];
            f = data[1];
            data[0] = t * c + a * f + o;
            data[1] = r * c + s * f + d;
            break;
          case "bezierCurveTo":
            l = data[0];
            b = data[1];
            _ = data[2];
            u = data[3];
            c = data[4];
            f = data[5];
            data[0] = t * l + a * b + o;
            data[1] = r * l + s * b + d;
            data[2] = t * _ + a * u + o;
            data[3] = r * _ + s * u + d;
            data[4] = t * c + a * f + o;
            data[5] = r * c + s * f + d;
            break;
          case "quadraticCurveTo":
            l = data[0];
            b = data[1];
            c = data[2];
            f = data[3];
            data[0] = t * l + a * b + o;
            data[1] = r * l + s * b + d;
            data[2] = t * c + a * f + o;
            data[3] = r * c + s * f + d;
            break;
          case "arcToSvg":
            c = data[5];
            f = data[6];
            p = data[0];
            m = data[1];
            data[0] = t * p + a * m;
            data[1] = r * p + s * m;
            data[5] = t * c + a * f + o;
            data[6] = r * c + s * f + d;
            break;
          case "circle":
            data[4] = adjustTransform(data[3], e);
            break;
          case "rect":
            data[4] = adjustTransform(data[4], e);
            break;
          case "ellipse":
            data[8] = adjustTransform(data[8], e);
            break;
          case "roundRect":
            data[5] = adjustTransform(data[5], e);
            break;
          case "addPath":
            data[0].transform(e);
            break;
          case "poly":
            data[2] = adjustTransform(data[2], e);
            break;
          case "regularPoly":
          case "chamferRect":
            data[5] = adjustTransform(data[5], e);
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
