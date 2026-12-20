var AssetButtonParam = class {
  constructor(assetName, tooltip, onClick, isFollowedBySplitter = false, alignRight = false) {
    this._assetName = assetName;
    this._tooltip = tooltip;
    this._onClick = onClick;
    this._isFollowedBySplitter = isFollowedBySplitter;
    this._alignRight = alignRight;
  }
  static {
    __name(this, "AssetButtonParam");
  }
  get assetName() {
    return this._assetName;
  }
  get tooltip() {
    return this._tooltip;
  }
  get onClick() {
    return this._onClick;
  }
  get isFollowedBySplitter() {
    return this._isFollowedBySplitter;
  }
  get alignRight() {
    return this._alignRight;
  }
};
