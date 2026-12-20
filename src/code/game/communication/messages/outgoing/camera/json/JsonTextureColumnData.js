var JsonTextureColumnData = class {
  static {
    __name(this, "JsonTextureColumnData");
  }
  _assetNames = [];
  addAssetName(assetName) {
    this._assetNames.push(assetName);
  }
  get assetNames() {
    return this._assetNames;
  }
  toJSON() {
    return { assetNames: this._assetNames };
  }
};
