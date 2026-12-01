var AdImageRequest = class {
  constructor(e, t = null, r = null, a = -1, s = -1) {
    this._roomId = e;
    this._imageURL = t;
    this._clickURL = r;
    this._objectId = a;
    this._objectCategory = s;
  }
  static {
    __name(this, "AdImageRequest");
  }
  get roomId() {
    return this._roomId;
  }
  get objectId() {
    return this._objectId;
  }
  get objectCategory() {
    return this._objectCategory;
  }
  get imageURL() {
    return this._imageURL ?? "";
  }
  get clickURL() {
    return this._clickURL ?? "";
  }
};
