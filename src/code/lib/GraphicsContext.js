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
      let graphicsContext = new GraphicsContext();
      graphicsContext.batchMode = this.batchMode;
      graphicsContext.instructions = this.instructions.slice();
      graphicsContext._activePath = this._activePath.clone();
      graphicsContext._transform = this._transform.clone();
      graphicsContext._fillStyle = { ...this._fillStyle };
      graphicsContext._strokeStyle = { ...this._strokeStyle };
      graphicsContext._stateStack = this._stateStack.slice();
      graphicsContext._bounds = this._bounds.clone();
      graphicsContext._boundsDirty = true;
      return graphicsContext;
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
      let { x: lastPoint, y: lastPoint2 } = this._activePath.getLastPoint(Point.shared);
      this._activePath.clear();
      this._activePath.moveTo(lastPoint, lastPoint2);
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
      for (let i = 0; i < 2; i++) {
        let t = this.instructions[this.instructions.length - 1 - i];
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
      let transform = this._transform;
      this._activePath.arc(
        transform.a * e + transform.c * t + transform.tx,
        transform.b * e + transform.d * t + transform.ty,
        r,
        a,
        s,
        o,
      );
      return this;
    }
    arcTo(e, t, r, a, s) {
      this._tick++;
      let transform = this._transform;
      this._activePath.arcTo(
        transform.a * e + transform.c * t + transform.tx,
        transform.b * e + transform.d * t + transform.ty,
        transform.a * r + transform.c * a + transform.tx,
        transform.b * r + transform.d * a + transform.ty,
        s,
      );
      return this;
    }
    arcToSvg(e, t, r, a, s, o, d) {
      this._tick++;
      let transform = this._transform;
      this._activePath.arcToSvg(
        e,
        t,
        r,
        a,
        s,
        transform.a * o + transform.c * d + transform.tx,
        transform.b * o + transform.d * d + transform.ty,
      );
      return this;
    }
    bezierCurveTo(e, t, r, a, s, o, d) {
      this._tick++;
      let transform = this._transform;
      this._activePath.bezierCurveTo(
        transform.a * e + transform.c * t + transform.tx,
        transform.b * e + transform.d * t + transform.ty,
        transform.a * r + transform.c * a + transform.tx,
        transform.b * r + transform.d * a + transform.ty,
        transform.a * s + transform.c * o + transform.tx,
        transform.b * s + transform.d * o + transform.ty,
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
      let transform = this._transform;
      this._activePath.lineTo(
        transform.a * e + transform.c * t + transform.tx,
        transform.b * e + transform.d * t + transform.ty,
      );
      return this;
    }
    moveTo(e, t) {
      this._tick++;
      let transform = this._transform;
      let instructions = this._activePath.instructions;
      let s = transform.a * e + transform.c * t + transform.tx;
      let o = transform.b * e + transform.d * t + transform.ty;
      return instructions.length === 1 && instructions[0].action === "moveTo"
        ? ((instructions[0].data[0] = s), (instructions[0].data[1] = o), this)
        : (this._activePath.moveTo(s, o), this);
    }
    quadraticCurveTo(e, t, r, a, s) {
      this._tick++;
      let transform = this._transform;
      this._activePath.quadraticCurveTo(
        transform.a * e + transform.c * t + transform.tx,
        transform.b * e + transform.d * t + transform.ty,
        transform.a * r + transform.c * a + transform.tx,
        transform.b * r + transform.d * a + transform.ty,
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
      let bounds = this._bounds;
      bounds.clear();
      for (let i = 0; i < this.instructions.length; i++) {
        let r = this.instructions[i];
        let action = r.action;
        if (action === "fill") {
          let data = r.data;
          bounds.addBounds(data.path.bounds);
        } else if (action === "texture") {
          let data = r.data;
          bounds.addFrame(data.dx, data.dy, data.dx + data.dw, data.dy + data.dh, data.transform);
        }
        if (action === "stroke") {
          let data = r.data;
          let alignment = data.style.alignment;
          let d = data.style.width * (1 - alignment);
          if (data.style.join === "miter") {
            d *= getMaxMiterRatio(data.path, data.style.miterLimit);
          }
          let bounds2 = data.path.bounds;
          bounds.addFrame(bounds2.minX - d, bounds2.minY - d, bounds2.maxX + d, bounds2.maxY + d);
        }
      }
      if (!bounds.isValid) {
        bounds.set(0, 0, 0, 0);
      }
      return bounds;
    }
    containsPoint(e) {
      if (!this.bounds.containsPoint(e.x, e.y)) return false;
      let instructions = this.instructions;
      let r = false;
      for (let i = 0; i < instructions.length; i++) {
        let s = instructions[i];
        let data = s.data;
        let path = data.path;
        if (!s.action || !path) continue;
        let style = data.style;
        let shapePrimitives = path.shapePath.shapePrimitives;
        for (let j = 0; j < shapePrimitives.length; j++) {
          let shape = shapePrimitives[j].shape;
          if (!style || !shape) continue;
          let transform = shapePrimitives[j].transform;
          let u = transform ? transform.applyInverse(e, __q_r) : e;
          if (s.action === "fill") r = shape.contains(u.x, u.y);
          else {
            let m = style;
            r = shape.strokeContains(u.x, u.y, m.width, m.alignment);
          }
          let hole = data.hole;
          if (hole) {
            let shapePrimitives = hole.shapePath?.shapePrimitives;
            if (shapePrimitives)
              for (let k = 0; k < shapePrimitives.length; k++)
                if (shapePrimitives[k].shape.contains(u.x, u.y)) {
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
