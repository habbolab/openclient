var BackgroundColorWidgetSlider = class BackgroundColorWidgetSlider {
  static {
    __name(this, "BackgroundColorWidgetSlider");
  }
  static _minValue = 0;
  static _maxValue = 255;
  _widget;
  _sliderContainer;
  _parameter;
  _sliderBaseBitmap = null;
  _sliderButtonBitmap = null;
  _referenceWidth = 0;
  _settingValue = false;
  constructor(e, t, r, a = 0) {
    this._widget = e;
    this._parameter = t;
    this._sliderContainer = r;
    let s = e.assets?.getAssetByName("dimmer_slider_base");
    this._sliderBaseBitmap = s?.content instanceof BitmapData ? s.content.clone() : null;
    s = e.assets?.getAssetByName("dimmer_slider_button");
    this._sliderButtonBitmap = s?.content instanceof BitmapData ? s.content.clone() : null;
    this.displaySlider();
    this.setValue(a);
  }
  dispose() {
    this._widget = null;
    this._sliderContainer = null;
    this._sliderBaseBitmap = null;
    this._sliderButtonBitmap = null;
  }
  setValue(e) {
    if (this._sliderContainer == null) return;
    let t = this._sliderContainer.findChildByName("slider_button");
    if (t != null) {
      this._settingValue = true;
      t.x = this.getSliderPosition(e);
      this._settingValue = false;
    }
  }
  getSliderPosition(e) {
    return Math.trunc(
      this._referenceWidth *
        ((e - BackgroundColorWidgetSlider._minValue) /
          (BackgroundColorWidgetSlider._maxValue - BackgroundColorWidgetSlider._minValue)),
    );
  }
  getValue(e) {
    return (
      Math.trunc(
        (e / this._referenceWidth) * (BackgroundColorWidgetSlider._maxValue - BackgroundColorWidgetSlider._minValue),
      ) + BackgroundColorWidgetSlider._minValue
    );
  }
  buttonProcedure = __name((e, t) => {
    if (!(e.type !== WindowEvent.WINDOW_EVENT_RELOCATED || this._settingValue)) {
      this._widget?.setParameterCallback(this._parameter, this.getValue(t.x));
    }
  }, "buttonProcedure");
  displaySlider() {
    if (this._sliderContainer == null) return;
    let e = this._sliderContainer.findChildByName("slider_base");
    if (e != null && this._sliderBaseBitmap != null) {
      e.bitmap?.dispose();
      e.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      e.bitmap.copyPixels(this._sliderBaseBitmap, this._sliderBaseBitmap.rect, new FlashPoint(0, 0), null, null, true);
    }
    let t = this._sliderContainer.findChildByName("slider_movement_area");
    if (t != null) {
      e = t.findChildByName("slider_button");
      if (e != null && this._sliderButtonBitmap != null) {
        e.bitmap?.dispose();
        e.bitmap = new BitmapData(this._sliderButtonBitmap.width, this._sliderButtonBitmap.height, true, 16777215);
        e.bitmap.copyPixels(
          this._sliderButtonBitmap,
          this._sliderButtonBitmap.rect,
          new FlashPoint(0, 0),
          null,
          null,
          true,
        );
        e.procedure = this.buttonProcedure;
        this._referenceWidth = t.width - e.width;
      }
    }
  }
};
