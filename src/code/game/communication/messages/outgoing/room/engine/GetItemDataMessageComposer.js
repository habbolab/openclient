var GetItemDataMessageComposer = class {
  static {
    __name(this, "GetItemDataMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
