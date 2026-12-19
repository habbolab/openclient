var FlashGraphics = class FlashGraphics {
  static {
    __name(this, "Graphics");
  }
  static GRADIENT_BOX_HALF_SIZE = 819.2;
  static GRADIENT_TEXTURE_SIZE = 256;
  _pixiObject = new Graphics();
  _owner;
  _fill = null;
  _fillActive = false;
  _lineThickness = 0;
  _lineColor = 0;
  _r52e98c4d8ee3b8 = 0;
  _ra8d2c4b1f1838d = 0;
  _lineAlpha = 1;
  _gradientFills = [];
  constructor(e) {
    this._owner = e;
    this._owner.attachGraphics(this._pixiObject);
  }
  get pixiObject() {
    return this._pixiObject;
  }
  clear() {
    this._pixiObject.clear();
    for (let e of this._gradientFills) e.destroy();
    this._gradientFills.length = 0;
    this._fill = null;
    this._fillActive = false;
    this._lineThickness = 0;
    this._lineColor = this._r52e98c4d8ee3b8 = 0;
    this._ra8d2c4b1f1838d = 0;
    this._lineAlpha = 1;
  }
  beginFill(e = 0, t = 1) {
    this._fill = { color: e & 16777215, alpha: t };
    this._fillActive = true;
  }
  beginGradientFill_(e, t, r, a, s = null, o = "pad", d = "rgb", c = 0) {
    if (d !== "rgb") throw new Error(`Graphics.beginGradientFill does not support interpolation method "${d}".`);
    if (c !== 0) throw new Error("Graphics.beginGradientFill does not support non-zero focal-point ratios.");
    if (e === "radial" && o !== "pad")
      throw new Error("Graphics.beginGradientFill radial gradients currently require pad spread.");
    let f = s ?? { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    let l = t.map((v, w) => ({
      offset: Math.max(0, Math.min(1, Number(a[w] ?? 0) / 255)),
      color: FlashGraphics.toCssColorStop(v, Number(r[w] ?? 1)),
    }));
    let b = o === "repeat" ? "repeat" : o === "reflect" ? "mirror-repeat" : "clamp-to-edge";
    let _;
    let u = FlashGraphics.GRADIENT_TEXTURE_SIZE;
    let p = FlashGraphics.GRADIENT_BOX_HALF_SIZE;
    let m = (2 * p) / u;
    if (e === "radial") {
      _ = new PixiFillGradient({
        type: "radial",
        center: { x: u / 2, y: u / 2 },
        outerCenter: { x: u / 2, y: u / 2 },
        innerRadius: 0,
        outerRadius: u / 2,
        colorStops: l,
        textureSpace: "global",
        wrapMode: b,
      });
      let v = createCanvasSurface(u, u);
      let w = getCanvasContext2d(v);
      if (v == null || w == null) throw new Error("Graphics.beginGradientFill requires a native canvas.");
      let I = w.createRadialGradient(u / 2, u / 2, 0, u / 2, u / 2, u / 2);
      for (let C of l) I.addColorStop(C.offset, C.color);
      w.fillStyle = I;
      w.fillRect(0, 0, u, u);
      _.texture = new Texture({ source: new ImageSource({ resource: v, addressMode: b }) });
      _.transform = new Matrix(f.a * m, f.b * m, f.c * m, f.d * m, f.tx - p * (f.a + f.c), f.ty - p * (f.b + f.d));
    } else {
      _ = new PixiFillGradient({
        type: "linear",
        start: { x: 0, y: 0 },
        end: { x: u, y: 0 },
        colorStops: l,
        textureSpace: "global",
        wrapMode: b,
      });
      _.buildGradient();
      _.transform = new Matrix(f.a * m, f.b * m, f.c, f.d, f.tx - p * f.a, f.ty - p * f.b);
    }
    this._gradientFills.push(_);
    this._fill = _;
    this._fillActive = true;
  }
  beginBitmapFill(e, t = null, r = true, a = false) {
    let s = e.texture;
    s.source.scaleMode = a ? "linear" : "nearest";
    let o = new FillPattern(s, r ? "repeat" : "no-repeat");
    o.setTransform(FlashGraphics.toPixiMatrix(t));
    this._fill = o;
    this._fillActive = true;
  }
  endFill() {
    this._fillActive = false;
  }
  lineStyle(e = 1, t = 0, r = 1) {
    this._lineThickness = e;
    this._ra8d2c4b1f1838d = t;
    this._lineAlpha = r;
  }
  moveTo(e, t) {
    this._lineColor = e;
    this._r52e98c4d8ee3b8 = t;
  }
  lineTo(e, t) {
    if (this._lineThickness > 0) {
      this._pixiObject
        .moveTo(this._lineColor, this._r52e98c4d8ee3b8)
        .lineTo(e, t)
        .stroke({ width: this._lineThickness, color: this._ra8d2c4b1f1838d & 16777215, alpha: this._lineAlpha });
    }
    this.moveTo(e, t);
  }
  drawRect(e, t, r, a) {
    if (!(r === 0 && a === 0)) {
      if (r === 0 || a === 0) {
        this.applyStyles(this._pixiObject.moveTo(e, t).lineTo(e + r, t + a));
        return;
      }
      this.applyStyles(this._pixiObject.rect(e, t, r, a));
    }
  }
  drawEllipse(e, t, r, a) {
    this.applyStyles(this._pixiObject.ellipse(e + r / 2, t + a / 2, r / 2, a / 2));
  }
  applyStyles(e) {
    if (this._fillActive && this._fill != null) {
      e.fill(this._fill);
    }
    if (this._lineThickness > 0) {
      e.stroke({ width: this._lineThickness, color: this._ra8d2c4b1f1838d & 16777215, alpha: this._lineAlpha });
    }
  }
  static toCssColorStop(e, t) {
    let r = Math.max(0, Math.min(1, Number.isNaN(t) ? 1 : t));
    let a = r < 1e-6 ? 0 : r;
    let s = (e >>> 16) & 255;
    let o = (e >>> 8) & 255;
    let d = e & 255;
    return `rgba(${s},${o},${d},${a})`;
  }
  static toPixiMatrix(e) {
    return e == null ? new Matrix() : new Matrix(e.a, e.b, e.c, e.d, e.tx, e.ty);
  }
};
