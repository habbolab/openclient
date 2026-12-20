var TwinkleImages = class TwinkleImages {
  constructor(questEngine) {
    this._questEngine = questEngine;
    if (this._questEngine != null)
      for (let i = 1; i <= TwinkleImages.IMAGE_COUNT; i++)
        this._questEngine.windowManager.resourceManager?.retrieveAsset(TwinkleImages.getImageUri(i), null);
  }
  static {
    __name(this, "TwinkleImages");
  }
  static IMAGE_COUNT = 6;
  getImage(e) {
    if (this._questEngine != null) {
      let assetByName = this._questEngine.windowManager.assets.getAssetByName(
        this._questEngine.interpolate(TwinkleImages.getImageUri(e)),
      );
      if (assetByName instanceof BitmapDataAsset) return assetByName.content;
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
