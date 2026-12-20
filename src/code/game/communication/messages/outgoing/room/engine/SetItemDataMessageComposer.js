var SetItemDataMessageComposer = class {
  static {
    __name(this, "SetItemDataMessageComposer");
  }
  constructor(objectId, colorHex = "", data = "") {
    this._objectId = objectId;
    this._colorHex = colorHex;
    this._data = data;
  }
  getMessageArray() {
    return [this._objectId, this._colorHex, this._data];
  }
  dispose() {}
};
