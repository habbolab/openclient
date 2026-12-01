var __q_r;
var graphicsContextTempMatrix;
var GraphicsContext;
var GraphicsContextExport;
var initGraphicsContext = __esm(() => {
  "use strict";

  initEventEmitter();
  initColor();
  initMatrix();
  initPoint();
  initTexture();
  initUid();
  initDeprecation();
  initBounds();
  initGraphicsPath();
  initSVGParser();
  initToFillStyle();
  initGetMaxMiterRatio();
  __q_r = new Point();
  graphicsContextTempMatrix = new Matrix();
  GraphicsContext = class GraphicsContext extends EventEmitter {
    static {
      __name(this, "_GraphicsContext");
    }
    constructor() {
      super(...arguments);
      this._gpuData = Object.create(null);
      this.autoGarbageCollect = true;
      this._gcLastUsed = -1;
      this.uid = uid("graphicsContext");
      this.dirty = true;
      this.batchMode = "auto";
      this.instructions = [];
      this.destroyed = false;
      this._activePath = new GraphicsPath();
      this._transform = new Matrix();
      this._fillStyle = { ...GraphicsContext.defaultFillStyle };
      this._strokeStyle = { ...GraphicsContext.defaultStrokeStyle };
      this._stateStack = [];
      this._tick = 0;
      this._bounds = new Bounds();
      this._boundsDirty = true;
    }
    clone() {
      let e = new GraphicsContext();
      e.batchMode = this.batchMode;
      e.instructions = this.instructions.slice();
      e._activePath = this._activePath.clone();
      e._transform = this._transform.clone();
      e._fillStyle = { ...this._fillStyle };
      e._strokeStyle = { ...this._strokeStyle };
      e._stateStack = this._stateStack.slice();
      e._bounds = this._bounds.clone();
      e._boundsDirty = true;
      return e;
    }
    get fillStyle() {
      return this._fillStyle;
    }
    set fillStyle(e) {
      this._fillStyle = toFillStyle(e, GraphicsContext.defaultFillStyle);
    }
    get strokeStyle() {
      return this._strokeStyle;
    }
    set strokeStyle(e) {
      this._strokeStyle = toStrokeStyle(e, GraphicsContext.defaultStrokeStyle);
    }
    setFillStyle(e) {
      this._fillStyle = toFillStyle(e, GraphicsContext.defaultFillStyle);
      return this;
    }
    setStrokeStyle(e) {
      this._strokeStyle = toFillStyle(e, GraphicsContext.defaultStrokeStyle);
      return this;
    }
    texture(e, t, r, a, s, o) {
      this.instructions.push({
        action: "texture",
        data: {
          image: e,
          dx: r || 0,
          dy: a || 0,
          dw: s || e.frame.width,
          dh: o || e.frame.height,
          transform: this._transform.clone(),
          alpha: this._fillStyle.alpha,
          style: t || t === 0 ? ___a.shared.setValue(t).toNumber() : 16777215,
        },
      });
      this.onUpdate();
      return this;
    }
    beginPath() {
      this._activePath = new GraphicsPath();
      return this;
    }
    fill(e, t) {
      let r;
      let a = this.instructions[this.instructions.length - 1];
      if (this._tick === 0 && a?.action === "stroke") {
        r = a.data.path;
      } else {
        r = this._activePath.clone();
      }
      return r
        ? (e != null &&
            (t !== void 0 &&
              typeof e == "number" &&
              (deprecation(
                v8_0_0,
                "GraphicsContext.fill(color, alpha) is deprecated, use GraphicsContext.fill({ color, alpha }) instead",
              ),
              (e = { color: e, alpha: t })),
            (this._fillStyle = toFillStyle(e, GraphicsContext.defaultFillStyle))),
          this.instructions.push({ action: "fill", data: { style: this.fillStyle, path: r } }),
          this.onUpdate(),
          this._initNextPathLocation(),
          (this._tick = 0),
          this)
        : this;
    }
    _initNextPathLocation() {
      let { x: e, y: t } = this._activePath.getLastPoint(Point.shared);
      this._activePath.clear();
      this._activePath.moveTo(e, t);
    }
    stroke(e) {
      let t;
      let r = this.instructions[this.instructions.length - 1];
      if (this._tick === 0 && r?.action === "fill") {
        t = r.data.path;
      } else {
        t = this._activePath.clone();
      }
      return t
        ? (e != null && (this._strokeStyle = toStrokeStyle(e, GraphicsContext.defaultStrokeStyle)),
          this.instructions.push({ action: "stroke", data: { style: this.strokeStyle, path: t } }),
          this.onUpdate(),
          this._initNextPathLocation(),
          (this._tick = 0),
          this)
        : this;
    }
    cut() {
      for (let e = 0; e < 2; e++) {
        let t = this.instructions[this.instructions.length - 1 - e];
        let r = this._activePath.clone();
        if (t && (t.action === "stroke" || t.action === "fill"))
          if (t.data.hole) t.data.hole.addPath(r);
          else {
            t.data.hole = r;
            break;
          }
      }
      this._initNextPathLocation();
      return this;
    }
    arc(e, t, r, a, s, o) {
      this._tick++;
      let d = this._transform;
      this._activePath.arc(d.a * e + d.c * t + d.tx, d.b * e + d.d * t + d.ty, r, a, s, o);
      return this;
    }
    arcTo(e, t, r, a, s) {
      this._tick++;
      let o = this._transform;
      this._activePath.arcTo(
        o.a * e + o.c * t + o.tx,
        o.b * e + o.d * t + o.ty,
        o.a * r + o.c * a + o.tx,
        o.b * r + o.d * a + o.ty,
        s,
      );
      return this;
    }
    arcToSvg(e, t, r, a, s, o, d) {
      this._tick++;
      let c = this._transform;
      this._activePath.arcToSvg(e, t, r, a, s, c.a * o + c.c * d + c.tx, c.b * o + c.d * d + c.ty);
      return this;
    }
    bezierCurveTo(e, t, r, a, s, o, d) {
      this._tick++;
      let c = this._transform;
      this._activePath.bezierCurveTo(
        c.a * e + c.c * t + c.tx,
        c.b * e + c.d * t + c.ty,
        c.a * r + c.c * a + c.tx,
        c.b * r + c.d * a + c.ty,
        c.a * s + c.c * o + c.tx,
        c.b * s + c.d * o + c.ty,
        d,
      );
      return this;
    }
    closePath() {
      this._tick++;
      this._activePath?.closePath();
      return this;
    }
    ellipse(e, t, r, a) {
      this._tick++;
      this._activePath.ellipse(e, t, r, a, this._transform.clone());
      return this;
    }
    circle(e, t, r) {
      this._tick++;
      this._activePath.circle(e, t, r, this._transform.clone());
      return this;
    }
    path(e) {
      this._tick++;
      this._activePath.addPath(e, this._transform.clone());
      return this;
    }
    lineTo(e, t) {
      this._tick++;
      let r = this._transform;
      this._activePath.lineTo(r.a * e + r.c * t + r.tx, r.b * e + r.d * t + r.ty);
      return this;
    }
    moveTo(e, t) {
      this._tick++;
      let r = this._transform;
      let a = this._activePath.instructions;
      let s = r.a * e + r.c * t + r.tx;
      let o = r.b * e + r.d * t + r.ty;
      return a.length === 1 && a[0].action === "moveTo"
        ? ((a[0].data[0] = s), (a[0].data[1] = o), this)
        : (this._activePath.moveTo(s, o), this);
    }
    quadraticCurveTo(e, t, r, a, s) {
      this._tick++;
      let o = this._transform;
      this._activePath.quadraticCurveTo(
        o.a * e + o.c * t + o.tx,
        o.b * e + o.d * t + o.ty,
        o.a * r + o.c * a + o.tx,
        o.b * r + o.d * a + o.ty,
        s,
      );
      return this;
    }
    rect(e, t, r, a) {
      this._tick++;
      this._activePath.rect(e, t, r, a, this._transform.clone());
      return this;
    }
    roundRect(e, t, r, a, s) {
      this._tick++;
      this._activePath.roundRect(e, t, r, a, s, this._transform.clone());
      return this;
    }
    poly(e, t) {
      this._tick++;
      this._activePath.poly(e, t, this._transform.clone());
      return this;
    }
    regularPoly(e, t, r, a, s = 0, o) {
      this._tick++;
      this._activePath.regularPoly(e, t, r, a, s, o);
      return this;
    }
    roundPoly(e, t, r, a, s, o) {
      this._tick++;
      this._activePath.roundPoly(e, t, r, a, s, o);
      return this;
    }
    roundShape(e, t, r, a) {
      this._tick++;
      this._activePath.roundShape(e, t, r, a);
      return this;
    }
    filletRect(e, t, r, a, s) {
      this._tick++;
      this._activePath.filletRect(e, t, r, a, s);
      return this;
    }
    chamferRect(e, t, r, a, s, o) {
      this._tick++;
      this._activePath.chamferRect(e, t, r, a, s, o);
      return this;
    }
    star(e, t, r, a, s = 0, o = 0) {
      this._tick++;
      this._activePath.star(e, t, r, a, s, o, this._transform.clone());
      return this;
    }
    svg(e) {
      this._tick++;
      SVGParser(e, this);
      return this;
    }
    restore() {
      let e = this._stateStack.pop();
      if (e) {
        this._transform = e.transform;
        this._fillStyle = e.fillStyle;
        this._strokeStyle = e.strokeStyle;
      }
      return this;
    }
    save() {
      this._stateStack.push({
        transform: this._transform.clone(),
        fillStyle: { ...this._fillStyle },
        strokeStyle: { ...this._strokeStyle },
      });
      return this;
    }
    getTransform() {
      return this._transform;
    }
    resetTransform() {
      this._transform.identity();
      return this;
    }
    rotate(e) {
      this._transform.rotate(e);
      return this;
    }
    scale(e, t = e) {
      this._transform.scale(e, t);
      return this;
    }
    setTransform(e, t, r, a, s, o) {
      return e instanceof Matrix
        ? (this._transform.set(e.a, e.b, e.c, e.d, e.tx, e.ty), this)
        : (this._transform.set(e, t, r, a, s, o), this);
    }
    transform(e, t, r, a, s, o) {
      return e instanceof Matrix
        ? (this._transform.append(e), this)
        : (graphicsContextTempMatrix.set(e, t, r, a, s, o), this._transform.append(graphicsContextTempMatrix), this);
    }
    translate(e, t = e) {
      this._transform.translate(e, t);
      return this;
    }
    clear() {
      this._activePath.clear();
      this.instructions.length = 0;
      this.resetTransform();
      this.onUpdate();
      return this;
    }
    onUpdate() {
      this._boundsDirty = true;
      this.dirty = true;
      this.emit("update", this, 16);
    }
    get bounds() {
      if (!this._boundsDirty) return this._bounds;
      this._boundsDirty = false;
      let e = this._bounds;
      e.clear();
      for (let t = 0; t < this.instructions.length; t++) {
        let r = this.instructions[t];
        let a = r.action;
        if (a === "fill") {
          let s = r.data;
          e.addBounds(s.path.bounds);
        } else if (a === "texture") {
          let s = r.data;
          e.addFrame(s.dx, s.dy, s.dx + s.dw, s.dy + s.dh, s.transform);
        }
        if (a === "stroke") {
          let s = r.data;
          let o = s.style.alignment;
          let d = s.style.width * (1 - o);
          if (s.style.join === "miter") {
            d *= getMaxMiterRatio(s.path, s.style.miterLimit);
          }
          let c = s.path.bounds;
          e.addFrame(c.minX - d, c.minY - d, c.maxX + d, c.maxY + d);
        }
      }
      if (!e.isValid) {
        e.set(0, 0, 0, 0);
      }
      return e;
    }
    containsPoint(e) {
      if (!this.bounds.containsPoint(e.x, e.y)) return false;
      let t = this.instructions;
      let r = false;
      for (let a = 0; a < t.length; a++) {
        let s = t[a];
        let o = s.data;
        let d = o.path;
        if (!s.action || !d) continue;
        let c = o.style;
        let f = d.shapePath.shapePrimitives;
        for (let l = 0; l < f.length; l++) {
          let b = f[l].shape;
          if (!c || !b) continue;
          let _ = f[l].transform;
          let u = _ ? _.applyInverse(e, __q_r) : e;
          if (s.action === "fill") r = b.contains(u.x, u.y);
          else {
            let m = c;
            r = b.strokeContains(u.x, u.y, m.width, m.alignment);
          }
          let p = o.hole;
          if (p) {
            let m = p.shapePath?.shapePrimitives;
            if (m)
              for (let v = 0; v < m.length; v++)
                if (m[v].shape.contains(u.x, u.y)) {
                  r = false;
                }
          }
          if (r) return true;
        }
      }
      return r;
    }
    unload() {
      this.emit("unload", this);
      for (let e in this._gpuData) this._gpuData[e]?.destroy();
      this._gpuData = Object.create(null);
    }
    destroy(e = false) {
      if (this.destroyed) return;
      this.destroyed = true;
      this._stateStack.length = 0;
      this._transform = null;
      this.unload();
      this.emit("destroy", this);
      this.removeAllListeners();
      if (typeof e == "boolean" ? e : e?.texture) {
        let r = typeof e == "boolean" ? e : e?.textureSource;
        if (this._fillStyle.texture) {
          if (this._fillStyle.fill && "uid" in this._fillStyle.fill) {
            this._fillStyle.fill.destroy();
          } else {
            this._fillStyle.texture.destroy(r);
          }
        }
        if (this._strokeStyle.texture) {
          if (this._strokeStyle.fill && "uid" in this._strokeStyle.fill) {
            this._strokeStyle.fill.destroy();
          } else {
            this._strokeStyle.texture.destroy(r);
          }
        }
      }
      this._fillStyle = null;
      this._strokeStyle = null;
      this.instructions = null;
      this._activePath = null;
      this._bounds = null;
      this._stateStack = null;
      this.customShader = null;
      this._transform = null;
    }
  };
  GraphicsContext.defaultFillStyle = {
    color: 16777215,
    alpha: 1,
    texture: Texture.WHITE,
    matrix: null,
    fill: null,
    textureSpace: "local",
  };
  GraphicsContext.defaultStrokeStyle = {
    width: 1,
    color: 16777215,
    alpha: 1,
    alignment: 0.5,
    miterLimit: 10,
    cap: "butt",
    join: "miter",
    texture: Texture.WHITE,
    matrix: null,
    fill: null,
    textureSpace: "local",
    pixelLine: false,
  };
  GraphicsContextExport = GraphicsContext;
});
