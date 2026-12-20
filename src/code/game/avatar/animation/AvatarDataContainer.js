var AvatarDataContainer = class {
  static {
    __name(this, "AvatarDataContainer");
  }
  _ink;
  _foreGround;
  _backGround;
  _colorTransform;
  _rgb;
  _r_;
  _g_;
  _b;
  _redMultiplier = 1;
  _greenMultiplier = 1;
  _blueMultiplier = 1;
  _alphaMultiplier = 1;
  _colorMap;
  _paletteIsGrayscale = true;
  constructor(xml) {
    this._ink = getXmlIntAttribute(xml, "ink");
    let foregroundText = getXmlAttribute(xml, "foreground").replace("#", "");
    let backgroundText = getXmlAttribute(xml, "background").replace("#", "");
    this._foreGround = Number.parseInt(foregroundText, 16) >>> 0;
    this._backGround = Number.parseInt(backgroundText, 16) >>> 0;
    this._rgb = this._foreGround;
    this._r_ = (this._rgb >> 16) & 255;
    this._g_ = (this._rgb >> 8) & 255;
    this._b = this._rgb & 255;
    this._redMultiplier = this._r_ / 255;
    this._greenMultiplier = this._g_ / 255;
    this._blueMultiplier = this._b / 255;
    if (this._ink === 37) {
      this._alphaMultiplier = 0.5;
      this._paletteIsGrayscale = false;
    }
    this._colorTransform = new ColorTransform(
      this._redMultiplier,
      this._greenMultiplier,
      this._blueMultiplier,
      this._alphaMultiplier,
    );
    this._colorMap = this.generatePaletteMapForGrayscale(this._backGround, this._foreGround);
  }
  get ink() {
    return this._ink;
  }
  get colorTransform() {
    return this._colorTransform;
  }
  get reds() {
    return this._colorMap.getValue("reds") ?? [];
  }
  get greens() {
    return this._colorMap.getValue("greens") ?? [];
  }
  get blues() {
    return this._colorMap.getValue("blues") ?? [];
  }
  get alphas() {
    return this._colorMap.getValue("alphas") ?? [];
  }
  get paletteIsGrayscale() {
    return this._paletteIsGrayscale;
  }
  generatePaletteMapForGrayscale(background, foreground) {
    let backAlpha = (background >> 24) & 255;
    let backRed = (background >> 16) & 255;
    let backGreen = (background >> 8) & 255;
    let backBlue = background & 255;
    let foreAlpha = (foreground >> 24) & 255;
    let foreRed = (foreground >> 16) & 255;
    let foreGreen = (foreground >> 8) & 255;
    let foreBlue = foreground & 255;
    let alphaStep = (foreAlpha - backAlpha) / 255;
    let redStep = (foreRed - backRed) / 255;
    let greenStep = (foreGreen - backGreen) / 255;
    let blueStep = (foreBlue - backBlue) / 255;
    let habboMap = new HabboMap();
    let reds = [];
    let greens = [];
    let blues = [];
    let alphas = [];
    let alpha = backAlpha;
    let red = backRed;
    let green = backGreen;
    let blue = backBlue;
    for (let i = 0; i < 256; i++) {
      if (red === backRed && green === backGreen && blue === backBlue) {
        alpha = 0;
      }
      alpha += alphaStep;
      red += redStep;
      green += greenStep;
      blue += blueStep;
      let alphaBits = (Math.floor(alpha) << 24) >>> 0;
      let color = (alphaBits | (Math.floor(red) << 16) | (Math.floor(green) << 8) | Math.floor(blue)) >>> 0;
      alphas.push(alphaBits);
      reds.push(color);
      greens.push(color);
      blues.push(color);
    }
    habboMap.add("alphas", alphas);
    habboMap.add("reds", reds);
    habboMap.add("greens", greens);
    habboMap.add("blues", blues);
    return habboMap;
  }
};
