var ToolbarMeMenuSoundSettingsSlider = class {
  static {
    __name(this, "MeMenuSoundSettingsSlider");
  }
  _soundSettingsItem;
  _sliderContainer;
  _referenceWidth = 0;
  _minValue;
  _maxValue;
  constructor(soundSettingsItem, sliderContainer, r, minValue = 0, maxValue = 1) {
    this._soundSettingsItem = soundSettingsItem;
    this._sliderContainer = sliderContainer;
    this._minValue = minValue;
    this._maxValue = maxValue;
    this.displaySlider();
  }
  dispose() {
    this._soundSettingsItem = null;
    this._sliderContainer = null;
  }
  setValue(e) {
    if (this._sliderContainer == null) return;
    let childByName = this._sliderContainer.findChildByName("slider_button");
    if (childByName != null) {
      childByName.x = this.getSliderPosition(e);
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
    let childByName = this._sliderContainer.findChildByName("slider_movement_area");
    let childByName2 = childByName?.findChildByName("slider_button");
    if (childByName != null && childByName2 != null) {
      childByName2.procedure = this.buttonProcedure;
      this._referenceWidth = childByName.width - childByName2.width;
    }
  }
};
