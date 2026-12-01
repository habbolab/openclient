var AssetButtonParam = class {
  constructor(e, t, r, a = false, s = false) {
    this._assetName = e;
    this._tooltip = t;
    this._onClick = r;
    this._isFollowedBySplitter = a;
    this._alignRight = s;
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
