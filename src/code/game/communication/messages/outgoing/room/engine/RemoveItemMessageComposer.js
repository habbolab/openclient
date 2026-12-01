var RemoveItemMessageComposer = class {
  static {
    __name(this, "RemoveItemMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
