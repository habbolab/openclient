var CameraFxStrengthSlider = class {
  constructor(view, sliderContainer, assetLibraryCollection) {
    this._view = view;
    this._sliderContainer = sliderContainer;
    this.storeAssets(assetLibraryCollection);
    this.displaySlider();
  }
  static {
    __name(this, "CameraFxStrengthSlider");
  }
  _sliderBaseBitmap = null;
  _sliderButtonBitmap = null;
  _activeBaseArea = null;
  _sliderBaseWidth = 0;
  _referenceWidth = 0;
  _sliderStartOffset = 0;
  dispose() {
    this._view = null;
    this._sliderContainer = null;
    this._sliderBaseBitmap = null;
    this._sliderButtonBitmap = null;
    this._activeBaseArea = null;
  }
  disable() {
    if (this._sliderContainer != null) {
      this._sliderContainer.visible = false;
    }
  }
  enable() {
    if (this._sliderContainer != null) {
      this._sliderContainer.visible = true;
    }
  }
  getScale() {
    return this._referenceWidth;
  }
  setValue(value) {
    let sliderButton = this._sliderContainer?.findChildByName("slider_button") ?? null;
    if (sliderButton != null) {
      sliderButton.x = value | 0;
    }
  }
  buttonProcedure = __name((event, target) => {
    if (event.type === WindowEvent.WINDOW_EVENT_RELOCATED) {
      if (this._activeBaseArea != null) {
        this._activeBaseArea.width = (target.x / this._referenceWidth) * this._sliderBaseWidth;
      }
    } else {
      if (event.type === WindowMouseEvent.UP || event.type === WindowMouseEvent.UP_OUTSIDE) {
        this._view?.setSelectedFxValue(target.x);
      }
    }
  }, "buttonProcedure");
  shaftProcedure = __name((event, target) => {
    let mouseEvent = event;
    if (event.type === WindowMouseEvent.DOWN && target.name === "shaft_click_area") {
      let sliderValue = (mouseEvent.localX - this._sliderStartOffset) | 0;
      this.setValue(sliderValue);
      this._view?.setSelectedFxValue(sliderValue);
    }
  }, "shaftProcedure");
  displaySlider() {
    if (this._sliderContainer == null) return;
    let shaftClickArea = this._sliderContainer.findChildByName("shaft_click_area");
    if (shaftClickArea != null) {
      shaftClickArea.procedure = this.shaftProcedure;
    }
    let sliderBase = this._sliderContainer.findChildByName("slider_base");
    if (sliderBase != null && this._sliderBaseBitmap != null) {
      this._sliderBaseWidth = sliderBase.width | 0;
      sliderBase.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      sliderBase.bitmap.copyPixels(
        this._sliderBaseBitmap,
        this._sliderBaseBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
      this._activeBaseArea = sliderBase;
    }
    let sliderMovementArea = this._sliderContainer.findChildByName("slider_movement_area");
    if (sliderMovementArea != null) {
      let sliderButton = sliderMovementArea.findChildByName("slider_button");
      if (sliderButton != null && this._sliderButtonBitmap != null) {
        sliderButton.bitmap = new BitmapData(
          this._sliderButtonBitmap.width,
          this._sliderButtonBitmap.height,
          true,
          16777215,
        );
        sliderButton.bitmap.copyPixels(
          this._sliderButtonBitmap,
          this._sliderButtonBitmap.rect,
          new FlashPoint(0, 0),
          null,
          null,
          true,
        );
        sliderButton.procedure = this.buttonProcedure;
        this._referenceWidth = (sliderMovementArea.width - sliderButton.width) | 0;
        this._sliderStartOffset = ((this._sliderBaseWidth - this._referenceWidth) / 2) | 0;
      }
    }
  }
  storeAssets(assetLibraryCollection) {
    if (assetLibraryCollection == null) return;
    let fxSliderBottomActive = assetLibraryCollection.getAssetByName("camera_fx_slider_bottom_active");
    let cameraFxSliderButton = assetLibraryCollection.getAssetByName("camera_fx_slider_button");
    this._sliderBaseBitmap = fxSliderBottomActive?.content;
    this._sliderButtonBitmap = cameraFxSliderButton?.content;
  }
};
