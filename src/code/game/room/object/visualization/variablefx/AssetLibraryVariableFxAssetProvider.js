var AssetLibraryVariableFxAssetProvider = class {
  constructor(assets) {
    this._assets = assets;
  }
  static {
    __name(this, "AssetLibraryVariableFxAssetProvider");
  }
  getBitmapData(assetName) {
    let assetByName = this._assets.getAssetByName(assetName);
    return assetByName instanceof BitmapDataAsset && assetByName.content instanceof BitmapData
      ? assetByName.content
      : null;
  }
  getXml(assetName) {
    let assetByName = this._assets.getAssetByName(assetName);
    return assetByName instanceof XmlAsset && assetByName.content instanceof XML ? assetByName.content : null;
  }
};
