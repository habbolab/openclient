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
    for (let gradientFill of this._gradientFills) gradientFill.destroy();
    this._gradientFills.length = 0;
    this._fill = null;
    this._fillActive = false;
    this._lineThickness = 0;
    this._lineColor = this._r52e98c4d8ee3b8 = 0;
    this._ra8d2c4b1f1838d = 0;
    this._lineAlpha = 1;
  }
  beginFill(color = 0, alpha = 1) {
    this._fill = { color: color & 16777215, alpha };
    this._fillActive = true;
  }
  beginGradientFill_(
    type,
    colors,
    alphas,
    ratios,
    matrix = null,
    spreadMethod = "pad",
    interpolationMethod = "rgb",
    focalPointRatio = 0,
  ) {
    if (interpolationMethod !== "rgb")
      throw new Error(`Graphics.beginGradientFill does not support interpolation method "${interpolationMethod}".`);
    if (focalPointRatio !== 0)
      throw new Error("Graphics.beginGradientFill does not support non-zero focal-point ratios.");
    if (type === "radial" && spreadMethod !== "pad")
      throw new Error("Graphics.beginGradientFill radial gradients currently require pad spread.");
    let gradientMatrix = matrix ?? { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    let colorStops = colors.map((color, index) => ({
      offset: Math.max(0, Math.min(1, Number(ratios[index] ?? 0) / 255)),
      color: FlashGraphics.toCssColorStop(color, Number(alphas[index] ?? 1)),
    }));
    let wrapMode =
      spreadMethod === "repeat" ? "repeat" : spreadMethod === "reflect" ? "mirror-repeat" : "clamp-to-edge";
    let fillGradient;
    let GRADIENT_TEXTURE_SIZE = FlashGraphics.GRADIENT_TEXTURE_SIZE;
    let GRADIENT_BOX_HALF_SIZE = FlashGraphics.GRADIENT_BOX_HALF_SIZE;
    let boxScale = (2 * GRADIENT_BOX_HALF_SIZE) / GRADIENT_TEXTURE_SIZE;
    if (type === "radial") {
      fillGradient = new PixiFillGradient({
        type: "radial",
        center: { x: GRADIENT_TEXTURE_SIZE / 2, y: GRADIENT_TEXTURE_SIZE / 2 },
        outerCenter: { x: GRADIENT_TEXTURE_SIZE / 2, y: GRADIENT_TEXTURE_SIZE / 2 },
        innerRadius: 0,
        outerRadius: GRADIENT_TEXTURE_SIZE / 2,
        colorStops,
        textureSpace: "global",
        wrapMode,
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
      for (let colorStop of colorStops) radialGradient.addColorStop(colorStop.offset, colorStop.color);
      canvasContext2d.fillStyle = radialGradient;
      canvasContext2d.fillRect(0, 0, GRADIENT_TEXTURE_SIZE, GRADIENT_TEXTURE_SIZE);
      fillGradient.texture = new Texture({
        source: new ImageSource({ resource: canvasSurface, addressMode: wrapMode }),
      });
      fillGradient.transform = new Matrix(
        gradientMatrix.a * boxScale,
        gradientMatrix.b * boxScale,
        gradientMatrix.c * boxScale,
        gradientMatrix.d * boxScale,
        gradientMatrix.tx - GRADIENT_BOX_HALF_SIZE * (gradientMatrix.a + gradientMatrix.c),
        gradientMatrix.ty - GRADIENT_BOX_HALF_SIZE * (gradientMatrix.b + gradientMatrix.d),
      );
    } else {
      fillGradient = new PixiFillGradient({
        type: "linear",
        start: { x: 0, y: 0 },
        end: { x: GRADIENT_TEXTURE_SIZE, y: 0 },
        colorStops,
        textureSpace: "global",
        wrapMode,
      });
      fillGradient.buildGradient();
      fillGradient.transform = new Matrix(
        gradientMatrix.a * boxScale,
        gradientMatrix.b * boxScale,
        gradientMatrix.c,
        gradientMatrix.d,
        gradientMatrix.tx - GRADIENT_BOX_HALF_SIZE * gradientMatrix.a,
        gradientMatrix.ty - GRADIENT_BOX_HALF_SIZE * gradientMatrix.b,
      );
    }
    this._gradientFills.push(fillGradient);
    this._fill = fillGradient;
    this._fillActive = true;
  }
  beginBitmapFill(bitmapData, matrix = null, repeat = true, smooth = false) {
    let texture = bitmapData.texture;
    texture.source.scaleMode = smooth ? "linear" : "nearest";
    let fillPattern = new FillPattern(texture, repeat ? "repeat" : "no-repeat");
    fillPattern.setTransform(FlashGraphics.toPixiMatrix(matrix));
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
  lineTo(x, y) {
    if (this._lineThickness > 0) {
      this._pixiObject
        .moveTo(this._lineColor, this._r52e98c4d8ee3b8)
        .lineTo(x, y)
        .stroke({ width: this._lineThickness, color: this._ra8d2c4b1f1838d & 16777215, alpha: this._lineAlpha });
    }
    this.moveTo(x, y);
  }
  drawRect(x, y, width, height) {
    if (!(width === 0 && height === 0)) {
      if (width === 0 || height === 0) {
        this.applyStyles(this._pixiObject.moveTo(x, y).lineTo(x + width, y + height));
        return;
      }
      this.applyStyles(this._pixiObject.rect(x, y, width, height));
    }
  }
  drawEllipse(x, y, width, height) {
    this.applyStyles(this._pixiObject.ellipse(x + width / 2, y + height / 2, width / 2, height / 2));
  }
  applyStyles(pixiGraphics) {
    if (this._fillActive && this._fill != null) {
      pixiGraphics.fill(this._fill);
    }
    if (this._lineThickness > 0) {
      pixiGraphics.stroke({
        width: this._lineThickness,
        color: this._ra8d2c4b1f1838d & 16777215,
        alpha: this._lineAlpha,
      });
    }
  }
  static toCssColorStop(color, alpha) {
    let clampedAlpha = Math.max(0, Math.min(1, Number.isNaN(alpha) ? 1 : alpha));
    let cssAlpha = clampedAlpha < 1e-6 ? 0 : clampedAlpha;
    let red = (color >>> 16) & 255;
    let green = (color >>> 8) & 255;
    let blue = color & 255;
    return `rgba(${red},${green},${blue},${cssAlpha})`;
  }
  static toPixiMatrix(matrix) {
    return matrix == null ? new Matrix() : new Matrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty);
  }
};
