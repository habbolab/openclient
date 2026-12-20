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
  constructor(view, sliderContainer, assetLibraryCollection, minValue = 0, maxValue = 255) {
    this._view = view;
    this._sliderContainer = sliderContainer;
    this._minValue = minValue;
    this._maxValue = maxValue;
    this.storeAssets(assetLibraryCollection);
    this.displaySlider();
  }
  dispose() {
    this._view = null;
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
  set min(minValue) {
    this._minValue = minValue;
    this.setValue(this._view?.selectedBrightness ?? 0);
  }
  set max(maxValue) {
    this._maxValue = maxValue;
    this.setValue(this._view?.selectedBrightness ?? 0);
  }
  getSliderPosition(value) {
    return Math.trunc(this._referenceWidth * ((value - this._minValue) / (this._maxValue - this._minValue)));
  }
  getValue(position) {
    return Math.trunc((position / this._referenceWidth) * (this._maxValue - this._minValue)) + this._minValue;
  }
  buttonProcedure = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.UP && event.type !== WindowMouseEvent.UP_OUTSIDE)) {
      this._view.selectedBrightness = this.getValue(target.x);
    }
  }, "buttonProcedure");
  displaySlider() {
    let childByName = this._sliderContainer?.findChildByName("slider_base");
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
    let childByName2 = this._sliderContainer?.findChildByName("slider_movement_area");
    let childByName3 = childByName2?.findChildByName("slider_button");
    if (childByName3 != null && this._sliderButtonBitmap != null && childByName2 != null) {
      childByName3.bitmap = new BitmapData(
        this._sliderButtonBitmap.width,
        this._sliderButtonBitmap.height,
        true,
        16777215,
      );
      childByName3.bitmap.copyPixels(
        this._sliderButtonBitmap,
        this._sliderButtonBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
      childByName3.procedure = this.buttonProcedure;
      this._referenceWidth = childByName2.width - childByName3.width;
    }
  }
  storeAssets(assetLibraryCollection) {
    if (assetLibraryCollection == null) return;
    let asset = assetLibraryCollection.getAssetByName("dimmer_slider_base");
    this._sliderBaseBitmap = asset?.content;
    asset = assetLibraryCollection.getAssetByName("dimmer_slider_button");
    this._sliderButtonBitmap = asset?.content;
  }
};
