var TwinkleImages = class TwinkleImages {
  constructor(e) {
    this._questEngine = e;
    if (this._questEngine != null)
      for (let t = 1; t <= TwinkleImages.IMAGE_COUNT; t++)
        this._questEngine.windowManager.resourceManager?.retrieveAsset(TwinkleImages.getImageUri(t), null);
  }
  static {
    __name(this, "TwinkleImages");
  }
  static IMAGE_COUNT = 6;
  getImage(e) {
    if (this._questEngine != null) {
      let t = this._questEngine.windowManager.assets.getAssetByName(
        this._questEngine.interpolate(TwinkleImages.getImageUri(e)),
      );
      if (t instanceof BitmapDataAsset) return t.content;
    }
    return null;
  }
  dispose() {
    this._questEngine = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  static getImageUri(e) {
    return `\${image.library.questing.url}ach_twinkle${e}.png`;
  }
};
