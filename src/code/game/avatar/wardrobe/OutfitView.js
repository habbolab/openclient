var OutfitView = class {
  static {
    __name(this, "OutfitView");
  }
  _assetSource;
  _windowManager;
  _window;
  _bitmap_2 = null;
  _gradient = null;
  _button = null;
  _bgColor = 0;
  _activeBgColor = 0;
  _gradientColor = 0;
  _activeGradientColor = 0;
  _active = false;
  constructor(windowManager, assetSource, hasFigure) {
    this._assetSource = assetSource;
    this._windowManager = windowManager;
    let assetByName = this._assetSource.getAssetByName("Outfit");
    this._window = assetByName != null ? windowManager.buildFromXML(assetByName.content) : null;
    if (this._window != null) {
      this._bitmap_2 = this._window.findChildByName("bitmap");
      this._gradient = this._window.findChildByName("outfit_gradient");
      this._button = this._window.findChildByName("button");
      if (this._gradient != null) {
        this._gradient.visible = false;
      }
      if (!hasFigure) {
        this._button?.disable();
      }
    }
  }
  dispose() {
    this._assetSource = null;
    this._windowManager = null;
    this._window?.dispose();
    this._window = null;
    this._bitmap_2 = null;
    this._gradient = null;
    this._button = null;
  }
  update(bitmapData) {
    if (this._bitmap_2 == null) return;
    this._bitmap_2.bitmap?.dispose();
    this._bitmap_2.bitmap = new BitmapData(this._bitmap_2.width, this._bitmap_2.height, true, 16777215);
    let offsetX = Math.floor((this._bitmap_2.width - bitmapData.width) / 2);
    let offsetY = this._bitmap_2.height - bitmapData.height;
    this._bitmap_2.bitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(offsetX, offsetY));
  }
  setColors(bgColor, activeBgColor, gradientColor, activeGradientColor) {
    this._bgColor = bgColor;
    this._activeBgColor = activeBgColor;
    this._gradientColor = gradientColor;
    this._activeGradientColor = activeGradientColor;
    this.updateBackgroundColors();
  }
  toggleActive(active) {
    this._active = active;
    this.updateBackgroundColors();
  }
  get window() {
    return this._window;
  }
  updateBackgroundColors() {
    if (this._button != null) {
      this._button.color = this._active ? this._activeBgColor : this._bgColor;
    }
    if (this._gradient != null) {
      if (this._gradientColor === -1) {
        this._gradient.visible = false;
        return;
      }
      this._gradient.color = this._active ? this._activeGradientColor : this._gradientColor;
      this._gradient.visible = true;
    }
  }
};
