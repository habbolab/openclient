var MeMenuSoundSettingsSlider = class {
  static {
    __name(this, "MeMenuSoundSettingsSlider");
  }
  _soundSettingsItem;
  _sliderContainer;
  _sliderBaseBitmap = null;
  _sliderButtonBitmap = null;
  _referenceWidth = 0;
  _minValue = 0;
  _maxValue = 1;
  constructor(e, t, r, a = 0, s = 1) {
    this._soundSettingsItem = e;
    this._sliderContainer = t;
    this._minValue = a;
    this._maxValue = s;
    this.storeAssets(r);
    this.displaySlider();
  }
  dispose() {
    this._soundSettingsItem = null;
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
  getSliderPosition(e) {
    return Math.trunc(this._referenceWidth * ((e - this._minValue) / (this._maxValue - this._minValue)));
  }
  getValue(e) {
    return (e / this._referenceWidth) * (this._maxValue - this._minValue) + this._minValue;
  }
  buttonProcedure = __name((e, t) => {
    if (e.type === WindowEvent.WINDOW_EVENT_RELOCATED) {
      this._soundSettingsItem?.saveVolume(this.getValue(t.x), false);
    }
  }, "buttonProcedure");
  displaySlider() {
    if (this._sliderContainer == null) return;
    let e = this._sliderContainer.findChildByName("slider_base");
    if (e != null && this._sliderBaseBitmap != null) {
      e.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      e.bitmap.copyPixels(this._sliderBaseBitmap, this._sliderBaseBitmap.rect, new FlashPoint(0, 0), null, null, true);
    }
    let t = this._sliderContainer.findChildByName("slider_movement_area");
    let r = t?.findChildByName("slider_button");
    let a = r?.findChildByName("slider_bitmap");
    if (t != null && r != null && a != null && this._sliderButtonBitmap != null) {
      a.bitmap = new BitmapData(this._sliderButtonBitmap.width, this._sliderButtonBitmap.height, true, 16777215);
      a.bitmap.copyPixels(
        this._sliderButtonBitmap,
        this._sliderButtonBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
      r.procedure = this.buttonProcedure;
      this._referenceWidth = t.width - a.width;
    }
  }
  storeAssets(e) {
    if (e == null) return;
    let t = e.getAssetByName("memenu_settings_slider_base");
    let r = e.getAssetByName("memenu_settings_slider_button");
    this._sliderBaseBitmap = t?.content ?? null;
    this._sliderButtonBitmap = r?.content ?? null;
  }
};
