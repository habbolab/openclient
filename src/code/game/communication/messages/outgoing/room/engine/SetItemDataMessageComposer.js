var SetItemDataMessageComposer = class {
  static {
    __name(this, "SetItemDataMessageComposer");
  }
  constructor(e, t = "", r = "") {
    this._objectId = e;
    this._colorHex = t;
    this._data = r;
  }
  getMessageArray() {
    return [this._objectId, this._colorHex, this._data];
  }
  dispose() {}
};
