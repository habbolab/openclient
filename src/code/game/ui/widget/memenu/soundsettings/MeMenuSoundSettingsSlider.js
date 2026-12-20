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
  constructor(soundSettingsItem, sliderContainer, assetLibraryCollection, minValue = 0, maxValue = 1) {
    this._soundSettingsItem = soundSettingsItem;
    this._sliderContainer = sliderContainer;
    this._minValue = minValue;
    this._maxValue = maxValue;
    this.storeAssets(assetLibraryCollection);
    this.displaySlider();
  }
  dispose() {
    this._soundSettingsItem = null;
    this._sliderContainer = null;
    this._sliderBaseBitmap = null;
    this._sliderButtonBitmap = null;
  }
  setValue(value) {
    let sliderButton = this._sliderContainer?.findChildByName("slider_button");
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
  buttonProcedure = __name((event, button) => {
    if (event.type === WindowEvent.WINDOW_EVENT_RELOCATED) {
      this._soundSettingsItem?.saveVolume(this.getValue(button.x), false);
    }
  }, "buttonProcedure");
  displaySlider() {
    if (this._sliderContainer == null) return;
    let sliderBase = this._sliderContainer.findChildByName("slider_base");
    if (sliderBase != null && this._sliderBaseBitmap != null) {
      sliderBase.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      sliderBase.bitmap.copyPixels(
        this._sliderBaseBitmap,
        this._sliderBaseBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
    }
    let sliderMovementArea = this._sliderContainer.findChildByName("slider_movement_area");
    let sliderButton = sliderMovementArea?.findChildByName("slider_button");
    let sliderBitmap = sliderButton?.findChildByName("slider_bitmap");
    if (
      sliderMovementArea != null &&
      sliderButton != null &&
      sliderBitmap != null &&
      this._sliderButtonBitmap != null
    ) {
      sliderBitmap.bitmap = new BitmapData(
        this._sliderButtonBitmap.width,
        this._sliderButtonBitmap.height,
        true,
        16777215,
      );
      sliderBitmap.bitmap.copyPixels(
        this._sliderButtonBitmap,
        this._sliderButtonBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
      sliderButton.procedure = this.buttonProcedure;
      this._referenceWidth = sliderMovementArea.width - sliderBitmap.width;
    }
  }
  storeAssets(assetLibraryCollection) {
    if (assetLibraryCollection == null) return;
    let memenuSettingsSliderBase = assetLibraryCollection.getAssetByName("memenu_settings_slider_base");
    let memenuSettingsSliderButton = assetLibraryCollection.getAssetByName("memenu_settings_slider_button");
    this._sliderBaseBitmap = memenuSettingsSliderBase?.content ?? null;
    this._sliderButtonBitmap = memenuSettingsSliderButton?.content ?? null;
  }
};
