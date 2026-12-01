var AssetLibraryVariableFxAssetProvider = class {
  constructor(e) {
    this._assets = e;
  }
  static {
    __name(this, "AssetLibraryVariableFxAssetProvider");
  }
  getBitmapData(e) {
    let t = this._assets.getAssetByName(e);
    return t instanceof BitmapDataAsset && t.content instanceof BitmapData ? t.content : null;
  }
  getXml(e) {
    let t = this._assets.getAssetByName(e);
    return t instanceof XmlAsset && t.content instanceof XML ? t.content : null;
  }
};
