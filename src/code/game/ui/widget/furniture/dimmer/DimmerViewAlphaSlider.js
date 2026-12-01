var DimmerViewAlphaSlider = class {
  static {
    __name(this, "DimmerViewAlphaSlider");
  }
  _view;
  _sliderContainer;
  _sliderBaseBitmap = null;
  _sliderButtonBitmap = null;
  _referenceWidth = 0;
  _minValue = 0;
  _maxValue = 255;
  constructor(e, t, r, a = 0, s = 255) {
    this._view = e;
    this._sliderContainer = t;
    this._minValue = a;
    this._maxValue = s;
    this.storeAssets(r);
    this.displaySlider();
  }
  dispose() {
    this._view = null;
    this._sliderContainer = null;
    this._sliderBaseBitmap = null;
    this._sliderButtonBitmap = null;
  }
  setValue(e) {
    let t = this._sliderContainer?.findChildByName("slider_button");
    if (t != null) {
      t.x = this.getSliderPosition(e);
    }
  }
  set min(e) {
    this._minValue = e;
    this.setValue(this._view?.selectedBrightness ?? 0);
  }
  set max(e) {
    this._maxValue = e;
    this.setValue(this._view?.selectedBrightness ?? 0);
  }
  getSliderPosition(e) {
    return Math.trunc(this._referenceWidth * ((e - this._minValue) / (this._maxValue - this._minValue)));
  }
  getValue(e) {
    return Math.trunc((e / this._referenceWidth) * (this._maxValue - this._minValue)) + this._minValue;
  }
  buttonProcedure = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.UP && e.type !== WindowMouseEvent.UP_OUTSIDE)) {
      this._view.selectedBrightness = this.getValue(t.x);
    }
  }, "buttonProcedure");
  displaySlider() {
    let e = this._sliderContainer?.findChildByName("slider_base");
    if (e != null && this._sliderBaseBitmap != null) {
      e.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      e.bitmap.copyPixels(this._sliderBaseBitmap, this._sliderBaseBitmap.rect, new FlashPoint(0, 0), null, null, true);
    }
    let t = this._sliderContainer?.findChildByName("slider_movement_area");
    let r = t?.findChildByName("slider_button");
    if (r != null && this._sliderButtonBitmap != null && t != null) {
      r.bitmap = new BitmapData(this._sliderButtonBitmap.width, this._sliderButtonBitmap.height, true, 16777215);
      r.bitmap.copyPixels(
        this._sliderButtonBitmap,
        this._sliderButtonBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
      r.procedure = this.buttonProcedure;
      this._referenceWidth = t.width - r.width;
    }
  }
  storeAssets(e) {
    if (e == null) return;
    let t = e.getAssetByName("dimmer_slider_base");
    this._sliderBaseBitmap = t?.content;
    t = e.getAssetByName("dimmer_slider_button");
    this._sliderButtonBitmap = t?.content;
  }
};
