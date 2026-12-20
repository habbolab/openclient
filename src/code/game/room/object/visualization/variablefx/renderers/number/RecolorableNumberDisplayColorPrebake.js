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
  getOrCreateNumbersPrebake(color) {
    let rgb = color & 16777215;
    let key = String(rgb);
    let prebake = this._numbersPrebakesByRgb[key];
    prebake != null || ((prebake = this.createNumbersPrebake(rgb)), (this._numbersPrebakesByRgb[key] = prebake));
    return prebake;
  }
  dispose() {
    for (let key in this._numbersPrebakesByRgb) this._numbersPrebakesByRgb[key]?.dispose();
    this._numbersPrebakesByRgb = {};
    this._layers = null;
    this.numbersLayer = null;
  }
  createNumbersPrebake(rgb) {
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
        this.createBaseColorTransformFromRgb(rgb),
      );
      this.drawOptionalPrebakeLayer(variableFxBitmapComposer, layers.numberLines, BlendMode.NORMAL);
      this.drawOptionalPrebakeLayer(variableFxBitmapComposer, layers.darkening, BlendMode.MULTIPLY);
      this.drawOptionalPrebakeLayer(variableFxBitmapComposer, layers.lighting, BlendMode.ADD);
    } finally {
      bitmapData.unlock();
    }
    return bitmapData;
  }
  drawOptionalPrebakeLayer(variableFxBitmapComposer, bitmapData, blendMode) {
    if (bitmapData != null) {
      variableFxBitmapComposer.drawLayer(bitmapData, 0, 0, blendMode, 255);
    }
  }
  createBaseColorTransformFromRgb(rgb) {
    return new ColorTransform(((rgb >>> 16) & 255) / 255, ((rgb >>> 8) & 255) / 255, (rgb & 255) / 255, 1);
  }
};
