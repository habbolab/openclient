var RecolorableNumberDisplayColorPrebake = class {
  static {
    __name(this, "RecolorableNumberDisplayColorPrebake");
  }
  numbersLayer;
  _layers;
  _numbersPrebakesByRgb = {};
  constructor(e) {
    this._layers = e;
    this.numbersLayer = e.numbers;
  }
  getOrCreateNumbersPrebake(e) {
    let t = e & 16777215;
    let r = String(t);
    let a = this._numbersPrebakesByRgb[r];
    a != null || ((a = this.createNumbersPrebake(t)), (this._numbersPrebakesByRgb[r] = a));
    return a;
  }
  dispose() {
    for (let e in this._numbersPrebakesByRgb) this._numbersPrebakesByRgb[e]?.dispose();
    this._numbersPrebakesByRgb = {};
    this._layers = null;
    this.numbersLayer = null;
  }
  createNumbersPrebake(e) {
    let t = this._layers;
    let r = t.numbers;
    let a = new BitmapData(r.width, r.height, true, 0);
    a.lock();
    try {
      let s = new VariableFxBitmapComposer(a);
      s.clear(0);
      s.drawSourceRegion(
        r,
        0,
        0,
        r.width,
        r.height,
        0,
        0,
        BlendMode.NORMAL,
        255,
        null,
        this.createBaseColorTransformFromRgb(e),
      );
      this.drawOptionalPrebakeLayer(s, t.numberLines, BlendMode.NORMAL);
      this.drawOptionalPrebakeLayer(s, t.darkening, BlendMode.MULTIPLY);
      this.drawOptionalPrebakeLayer(s, t.lighting, BlendMode.ADD);
    } finally {
      a.unlock();
    }
    return a;
  }
  drawOptionalPrebakeLayer(e, t, r) {
    if (t != null) {
      e.drawLayer(t, 0, 0, r, 255);
    }
  }
  createBaseColorTransformFromRgb(e) {
    return new ColorTransform(((e >>> 16) & 255) / 255, ((e >>> 8) & 255) / 255, (e & 255) / 255, 1);
  }
};
