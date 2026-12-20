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
    let childByName = this._sliderContainer?.findChildByName("slider_button");
    if (childByName != null) {
      childByName.x = this.getSliderPosition(value);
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
    let childByName = this._sliderContainer.findChildByName("slider_base");
    if (childByName != null && this._sliderBaseBitmap != null) {
      childByName.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      childByName.bitmap.copyPixels(
        this._sliderBaseBitmap,
        this._sliderBaseBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
    }
    let childByName2 = this._sliderContainer.findChildByName("slider_movement_area");
    let childByName3 = childByName2?.findChildByName("slider_button");
    let sliderBitmap = childByName3?.findChildByName("slider_bitmap");
    if (childByName2 != null && childByName3 != null && sliderBitmap != null && this._sliderButtonBitmap != null) {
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
      childByName3.procedure = this.buttonProcedure;
      this._referenceWidth = childByName2.width - sliderBitmap.width;
    }
  }
  storeAssets(assetLibraryCollection) {
    if (assetLibraryCollection == null) return;
    let assetByName = assetLibraryCollection.getAssetByName("memenu_settings_slider_base");
    let assetByName2 = assetLibraryCollection.getAssetByName("memenu_settings_slider_button");
    this._sliderBaseBitmap = assetByName?.content ?? null;
    this._sliderButtonBitmap = assetByName2?.content ?? null;
  }
};
