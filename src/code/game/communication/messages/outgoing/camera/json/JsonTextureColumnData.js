var JsonTextureColumnData = class {
  static {
    __name(this, "JsonTextureColumnData");
  }
  _assetNames = [];
  addAssetName(e) {
    this._assetNames.push(e);
  }
  get assetNames() {
    return this._assetNames;
  }
  toJSON() {
    return { assetNames: this._assetNames };
  }
};
