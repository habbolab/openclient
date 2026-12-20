var RemoveItemMessageComposer = class {
  static {
    __name(this, "RemoveItemMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
