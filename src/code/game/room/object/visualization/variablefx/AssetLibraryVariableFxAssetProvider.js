var AssetLibraryVariableFxAssetProvider = class {
  constructor(assets) {
    this._assets = assets;
  }
  static {
    __name(this, "AssetLibraryVariableFxAssetProvider");
  }
  getBitmapData(assetName) {
    let asset = this._assets.getAssetByName(assetName);
    return asset instanceof BitmapDataAsset && asset.content instanceof BitmapData ? asset.content : null;
  }
  getXml(assetName) {
    let asset = this._assets.getAssetByName(assetName);
    return asset instanceof XmlAsset && asset.content instanceof XML ? asset.content : null;
  }
};
