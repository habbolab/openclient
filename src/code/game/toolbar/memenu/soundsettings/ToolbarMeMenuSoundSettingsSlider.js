var ToolbarMeMenuSoundSettingsSlider = class {
  static {
    __name(this, "MeMenuSoundSettingsSlider");
  }
  _soundSettingsItem;
  _sliderContainer;
  _referenceWidth = 0;
  _minValue;
  _maxValue;
  constructor(e, t, r, a = 0, s = 1) {
    this._soundSettingsItem = e;
    this._sliderContainer = t;
    this._minValue = a;
    this._maxValue = s;
    this.displaySlider();
  }
  dispose() {
    this._soundSettingsItem = null;
    this._sliderContainer = null;
  }
  setValue(e) {
    if (this._sliderContainer == null) return;
    let t = this._sliderContainer.findChildByName("slider_button");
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
    let e = this._sliderContainer.findChildByName("slider_movement_area");
    let t = e?.findChildByName("slider_button");
    if (e != null && t != null) {
      t.procedure = this.buttonProcedure;
      this._referenceWidth = e.width - t.width;
    }
  }
};
