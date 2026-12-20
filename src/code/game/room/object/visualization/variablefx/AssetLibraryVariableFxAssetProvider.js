var AssetLibraryVariableFxAssetProvider = class {
  constructor(assets) {
    this._assets = assets;
  }
  static {
    __name(this, "AssetLibraryVariableFxAssetProvider");
  }
  getBitmapData(e) {
    let assetByName = this._assets.getAssetByName(e);
    return assetByName instanceof BitmapDataAsset && assetByName.content instanceof BitmapData
      ? assetByName.content
      : null;
  }
  getXml(e) {
    let assetByName = this._assets.getAssetByName(e);
    return assetByName instanceof XmlAsset && assetByName.content instanceof XML ? assetByName.content : null;
  }
};
