var RecolorableNumberDisplayColorPrebake = class {
  static {
    __name(this, "RecolorableNumberDisplayColorPrebake");
  }
  numbersLayer;
  _layers;
  _numbersPrebakesByRgb = {};
  constructor(layers) {
    this._layers = layers;
    this.numbersLayer = layers.numbers;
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
    let layers = this._layers;
    let numbers = layers.numbers;
    let bitmapData = new BitmapData(numbers.width, numbers.height, true, 0);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawSourceRegion(
        numbers,
        0,
        0,
        numbers.width,
        numbers.height,
        0,
        0,
        BlendMode.NORMAL,
        255,
        null,
        this.createBaseColorTransformFromRgb(e),
      );
      this.drawOptionalPrebakeLayer(variableFxBitmapComposer, layers.numberLines, BlendMode.NORMAL);
      this.drawOptionalPrebakeLayer(variableFxBitmapComposer, layers.darkening, BlendMode.MULTIPLY);
      this.drawOptionalPrebakeLayer(variableFxBitmapComposer, layers.lighting, BlendMode.ADD);
    } finally {
      bitmapData.unlock();
    }
    return bitmapData;
  }
  drawOptionalPrebakeLayer(variableFxBitmapComposer, bitmapData, r) {
    if (bitmapData != null) {
      variableFxBitmapComposer.drawLayer(bitmapData, 0, 0, r, 255);
    }
  }
  createBaseColorTransformFromRgb(e) {
    return new ColorTransform(((e >>> 16) & 255) / 255, ((e >>> 8) & 255) / 255, (e & 255) / 255, 1);
  }
};
