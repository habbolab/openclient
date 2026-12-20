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
  constructor(e) {
    this._ink = getXmlIntAttribute(e, "ink");
    let t = getXmlAttribute(e, "foreground").replace("#", "");
    let r = getXmlAttribute(e, "background").replace("#", "");
    this._foreGround = Number.parseInt(t, 16) >>> 0;
    this._backGround = Number.parseInt(r, 16) >>> 0;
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
  generatePaletteMapForGrayscale(e, t) {
    let r = (e >> 24) & 255;
    let a = (e >> 16) & 255;
    let s = (e >> 8) & 255;
    let o = e & 255;
    let d = (t >> 24) & 255;
    let c = (t >> 16) & 255;
    let f = (t >> 8) & 255;
    let l = t & 255;
    let b = (d - r) / 255;
    let _ = (c - a) / 255;
    let u = (f - s) / 255;
    let p = (l - o) / 255;
    let habboMap = new HabboMap();
    let v = [];
    let w = [];
    let I = [];
    let C = [];
    let W = r;
    let T = a;
    let k = s;
    let S = o;
    for (let i = 0; i < 256; i++) {
      if (T === a && k === s && S === o) {
        W = 0;
      }
      W += b;
      T += _;
      k += u;
      S += p;
      let z = (Math.floor(W) << 24) >>> 0;
      let X = (z | (Math.floor(T) << 16) | (Math.floor(k) << 8) | Math.floor(S)) >>> 0;
      C.push(z);
      v.push(X);
      w.push(X);
      I.push(X);
    }
    habboMap.add("alphas", C);
    habboMap.add("reds", v);
    habboMap.add("greens", w);
    habboMap.add("blues", I);
    return habboMap;
  }
};
