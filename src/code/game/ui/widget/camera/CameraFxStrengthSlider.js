var CameraFxStrengthSlider = class {
  constructor(e, t, r) {
    this._view = e;
    this._sliderContainer = t;
    this.storeAssets(r);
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
  setValue(e) {
    let t = this._sliderContainer?.findChildByName("slider_button") ?? null;
    if (t != null) {
      t.x = e | 0;
    }
  }
  buttonProcedure = __name((e, t) => {
    if (e.type === WindowEvent.WINDOW_EVENT_RELOCATED) {
      if (this._activeBaseArea != null) {
        this._activeBaseArea.width = (t.x / this._referenceWidth) * this._sliderBaseWidth;
      }
    } else {
      if (e.type === WindowMouseEvent.UP || e.type === WindowMouseEvent.UP_OUTSIDE) {
        this._view?.setSelectedFxValue(t.x);
      }
    }
  }, "buttonProcedure");
  shaftProcedure = __name((e, t) => {
    let r = e;
    if (e.type === WindowMouseEvent.DOWN && t.name === "shaft_click_area") {
      let a = (r.localX - this._sliderStartOffset) | 0;
      this.setValue(a);
      this._view?.setSelectedFxValue(a);
    }
  }, "shaftProcedure");
  displaySlider() {
    if (this._sliderContainer == null) return;
    let e = this._sliderContainer.findChildByName("shaft_click_area");
    if (e != null) {
      e.procedure = this.shaftProcedure;
    }
    let t = this._sliderContainer.findChildByName("slider_base");
    if (t != null && this._sliderBaseBitmap != null) {
      this._sliderBaseWidth = t.width | 0;
      t.bitmap = new BitmapData(this._sliderBaseBitmap.width, this._sliderBaseBitmap.height, true, 16777215);
      t.bitmap.copyPixels(this._sliderBaseBitmap, this._sliderBaseBitmap.rect, new FlashPoint(0, 0), null, null, true);
      this._activeBaseArea = t;
    }
    let r = this._sliderContainer.findChildByName("slider_movement_area");
    if (r != null) {
      let a = r.findChildByName("slider_button");
      if (a != null && this._sliderButtonBitmap != null) {
        a.bitmap = new BitmapData(this._sliderButtonBitmap.width, this._sliderButtonBitmap.height, true, 16777215);
        a.bitmap.copyPixels(
          this._sliderButtonBitmap,
          this._sliderButtonBitmap.rect,
          new FlashPoint(0, 0),
          null,
          null,
          true,
        );
        a.procedure = this.buttonProcedure;
        this._referenceWidth = (r.width - a.width) | 0;
        this._sliderStartOffset = ((this._sliderBaseWidth - this._referenceWidth) / 2) | 0;
      }
    }
  }
  storeAssets(e) {
    if (e == null) return;
    let t = e.getAssetByName("camera_fx_slider_bottom_active");
    let r = e.getAssetByName("camera_fx_slider_button");
    this._sliderBaseBitmap = t?.content;
    this._sliderButtonBitmap = r?.content;
  }
};
