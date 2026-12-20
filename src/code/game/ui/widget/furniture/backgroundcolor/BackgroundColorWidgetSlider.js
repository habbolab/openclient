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
  constructor(widget, parameter, sliderContainer, value = 0) {
    this._widget = widget;
    this._parameter = parameter;
    this._sliderContainer = sliderContainer;
    let asset = widget.assets?.getAssetByName("dimmer_slider_base");
    this._sliderBaseBitmap = asset?.content instanceof BitmapData ? asset.content.clone() : null;
    asset = widget.assets?.getAssetByName("dimmer_slider_button");
    this._sliderButtonBitmap = asset?.content instanceof BitmapData ? asset.content.clone() : null;
    this.displaySlider();
    this.setValue(value);
  }
  dispose() {
    this._widget = null;
    this._sliderContainer = null;
    this._sliderBaseBitmap = null;
    this._sliderButtonBitmap = null;
  }
  setValue(value) {
    if (this._sliderContainer == null) return;
    let sliderButton = this._sliderContainer.findChildByName("slider_button");
    if (sliderButton != null) {
      this._settingValue = true;
      sliderButton.x = this.getSliderPosition(value);
      this._settingValue = false;
    }
  }
  getSliderPosition(value) {
    return Math.trunc(
      this._referenceWidth *
        ((value - BackgroundColorWidgetSlider._minValue) /
          (BackgroundColorWidgetSlider._maxValue - BackgroundColorWidgetSlider._minValue)),
    );
  }
  getValue(position) {
    return (
      Math.trunc(
        (position / this._referenceWidth) *
          (BackgroundColorWidgetSlider._maxValue - BackgroundColorWidgetSlider._minValue),
      ) + BackgroundColorWidgetSlider._minValue
    );
  }
  buttonProcedure = __name((event, target) => {
    if (!(event.type !== WindowEvent.WINDOW_EVENT_RELOCATED || this._settingValue)) {
      this._widget?.setParameterCallback(this._parameter, this.getValue(target.x));
    }
  }, "buttonProcedure");
  displaySlider() {
    if (this._sliderContainer == null) return;
    let sliderItem = this._sliderContainer.findChildByName("slider_base");
    if (sliderItem != null && this._sliderBaseBitmap != null) {
      sliderItem.bitmap?.dispose();
      sliderItem.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      sliderItem.bitmap.copyPixels(
        this._sliderBaseBitmap,
        this._sliderBaseBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
    }
    let sliderMovementArea = this._sliderContainer.findChildByName("slider_movement_area");
    if (sliderMovementArea != null) {
      sliderItem = sliderMovementArea.findChildByName("slider_button");
      if (sliderItem != null && this._sliderButtonBitmap != null) {
        sliderItem.bitmap?.dispose();
        sliderItem.bitmap = new BitmapData(
          this._sliderButtonBitmap.width,
          this._sliderButtonBitmap.height,
          true,
          16777215,
        );
        sliderItem.bitmap.copyPixels(
          this._sliderButtonBitmap,
          this._sliderButtonBitmap.rect,
          new FlashPoint(0, 0),
          null,
          null,
          true,
        );
        sliderItem.procedure = this.buttonProcedure;
        this._referenceWidth = sliderMovementArea.width - sliderItem.width;
      }
    }
  }
};
