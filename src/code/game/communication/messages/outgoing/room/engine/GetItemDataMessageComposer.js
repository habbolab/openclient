var GetItemDataMessageComposer = class {
  static {
    __name(this, "GetItemDataMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
