var ToolbarMeMenuSoundSettingsSlider = class {
  static {
    __name(this, "MeMenuSoundSettingsSlider");
  }
  _soundSettingsItem;
  _sliderContainer;
  _referenceWidth = 0;
  _minValue;
  _maxValue;
  constructor(soundSettingsItem, sliderContainer, assets, minValue = 0, maxValue = 1) {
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
  setValue(value) {
    if (this._sliderContainer == null) return;
    let sliderButton = this._sliderContainer.findChildByName("slider_button");
    if (sliderButton != null) {
      sliderButton.x = this.getSliderPosition(value);
    }
  }
  getSliderPosition(value) {
    return Math.trunc(this._referenceWidth * ((value - this._minValue) / (this._maxValue - this._minValue)));
  }
  getValue(position) {
    return (position / this._referenceWidth) * (this._maxValue - this._minValue) + this._minValue;
  }
  buttonProcedure = __name((event, window) => {
    if (event.type === WindowEvent.WINDOW_EVENT_RELOCATED) {
      this._soundSettingsItem?.saveVolume(this.getValue(window.x), false);
    }
  }, "buttonProcedure");
  displaySlider() {
    if (this._sliderContainer == null) return;
    let sliderMovementArea = this._sliderContainer.findChildByName("slider_movement_area");
    let sliderButton = sliderMovementArea?.findChildByName("slider_button");
    if (sliderMovementArea != null && sliderButton != null) {
      sliderButton.procedure = this.buttonProcedure;
      this._referenceWidth = sliderMovementArea.width - sliderButton.width;
    }
  }
};
