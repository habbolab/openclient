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
    let childByName = this._sliderContainer?.findChildByName("slider_button") ?? null;
    if (childByName != null) {
      childByName.x = value | 0;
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
    let childByName = this._sliderContainer.findChildByName("shaft_click_area");
    if (childByName != null) {
      childByName.procedure = this.shaftProcedure;
    }
    let childByName2 = this._sliderContainer.findChildByName("slider_base");
    if (childByName2 != null && this._sliderBaseBitmap != null) {
      this._sliderBaseWidth = childByName2.width | 0;
      childByName2.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      childByName2.bitmap.copyPixels(
        this._sliderBaseBitmap,
        this._sliderBaseBitmap.rect,
        new FlashPoint(0, 0),
        null,
        null,
        true,
      );
      this._activeBaseArea = childByName2;
    }
    let childByName3 = this._sliderContainer.findChildByName("slider_movement_area");
    if (childByName3 != null) {
      let childByName = childByName3.findChildByName("slider_button");
      if (childByName != null && this._sliderButtonBitmap != null) {
        childByName.bitmap = new BitmapData(
          this._sliderButtonBitmap.width,
          this._sliderButtonBitmap.height,
          true,
          16777215,
        );
        childByName.bitmap.copyPixels(
          this._sliderButtonBitmap,
          this._sliderButtonBitmap.rect,
          new FlashPoint(0, 0),
          null,
          null,
          true,
        );
        childByName.procedure = this.buttonProcedure;
        this._referenceWidth = (childByName3.width - childByName.width) | 0;
        this._sliderStartOffset = ((this._sliderBaseWidth - this._referenceWidth) / 2) | 0;
      }
    }
  }
  storeAssets(assetLibraryCollection) {
    if (assetLibraryCollection == null) return;
    let assetByName = assetLibraryCollection.getAssetByName("camera_fx_slider_bottom_active");
    let assetByName2 = assetLibraryCollection.getAssetByName("camera_fx_slider_button");
    this._sliderBaseBitmap = assetByName?.content;
    this._sliderButtonBitmap = assetByName2?.content;
  }
};
