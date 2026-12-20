var PresentOpenMessageComposer = class {
  static {
    __name(this, "PresentOpenMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
