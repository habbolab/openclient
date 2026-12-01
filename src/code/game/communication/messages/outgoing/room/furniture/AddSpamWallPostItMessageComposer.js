var AddSpamWallPostItMessageComposer = class {
  static {
    __name(this, "AddSpamWallPostItMessageComposer");
  }
  constructor(e, t, r, a) {
    this._itemId = e;
    this._location = t;
    this._colorHex = r;
    this._message = a;
  }
  getMessageArray() {
    return [this._itemId, this._location, this._colorHex, this._message];
  }
  dispose() {}
};
