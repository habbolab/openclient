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
  constructor(owner) {
    this._owner = owner;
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
  beginFill(e = 0, alpha = 1) {
    this._fill = { color: e & 16777215, alpha };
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
    let GRADIENT_TEXTURE_SIZE = FlashGraphics.GRADIENT_TEXTURE_SIZE;
    let GRADIENT_BOX_HALF_SIZE = FlashGraphics.GRADIENT_BOX_HALF_SIZE;
    let m = (2 * GRADIENT_BOX_HALF_SIZE) / GRADIENT_TEXTURE_SIZE;
    if (e === "radial") {
      _ = new PixiFillGradient({
        type: "radial",
        center: { x: GRADIENT_TEXTURE_SIZE / 2, y: GRADIENT_TEXTURE_SIZE / 2 },
        outerCenter: { x: GRADIENT_TEXTURE_SIZE / 2, y: GRADIENT_TEXTURE_SIZE / 2 },
        innerRadius: 0,
        outerRadius: GRADIENT_TEXTURE_SIZE / 2,
        colorStops: l,
        textureSpace: "global",
        wrapMode: b,
      });
      let canvasSurface = createCanvasSurface(GRADIENT_TEXTURE_SIZE, GRADIENT_TEXTURE_SIZE);
      let canvasContext2d = getCanvasContext2d(canvasSurface);
      if (canvasSurface == null || canvasContext2d == null)
        throw new Error("Graphics.beginGradientFill requires a native canvas.");
      let radialGradient = canvasContext2d.createRadialGradient(
        GRADIENT_TEXTURE_SIZE / 2,
        GRADIENT_TEXTURE_SIZE / 2,
        0,
        GRADIENT_TEXTURE_SIZE / 2,
        GRADIENT_TEXTURE_SIZE / 2,
        GRADIENT_TEXTURE_SIZE / 2,
      );
      for (let C of l) radialGradient.addColorStop(C.offset, C.color);
      canvasContext2d.fillStyle = radialGradient;
      canvasContext2d.fillRect(0, 0, GRADIENT_TEXTURE_SIZE, GRADIENT_TEXTURE_SIZE);
      _.texture = new Texture({ source: new ImageSource({ resource: canvasSurface, addressMode: b }) });
      _.transform = new Matrix(
        f.a * m,
        f.b * m,
        f.c * m,
        f.d * m,
        f.tx - GRADIENT_BOX_HALF_SIZE * (f.a + f.c),
        f.ty - GRADIENT_BOX_HALF_SIZE * (f.b + f.d),
      );
    } else {
      _ = new PixiFillGradient({
        type: "linear",
        start: { x: 0, y: 0 },
        end: { x: GRADIENT_TEXTURE_SIZE, y: 0 },
        colorStops: l,
        textureSpace: "global",
        wrapMode: b,
      });
      _.buildGradient();
      _.transform = new Matrix(
        f.a * m,
        f.b * m,
        f.c,
        f.d,
        f.tx - GRADIENT_BOX_HALF_SIZE * f.a,
        f.ty - GRADIENT_BOX_HALF_SIZE * f.b,
      );
    }
    this._gradientFills.push(_);
    this._fill = _;
    this._fillActive = true;
  }
  beginBitmapFill(e, t = null, r = true, a = false) {
    let texture = e.texture;
    texture.source.scaleMode = a ? "linear" : "nearest";
    let fillPattern = new FillPattern(texture, r ? "repeat" : "no-repeat");
    fillPattern.setTransform(FlashGraphics.toPixiMatrix(t));
    this._fill = fillPattern;
    this._fillActive = true;
  }
  endFill() {
    this._fillActive = false;
  }
  lineStyle(lineThickness = 1, ra8d2c4b1f1838d = 0, lineAlpha = 1) {
    this._lineThickness = lineThickness;
    this._ra8d2c4b1f1838d = ra8d2c4b1f1838d;
    this._lineAlpha = lineAlpha;
  }
  moveTo(lineColor, r52e98c4d8ee3b8) {
    this._lineColor = lineColor;
    this._r52e98c4d8ee3b8 = r52e98c4d8ee3b8;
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
