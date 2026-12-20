var ThrowDiceMessageComposer = class {
  static {
    __name(this, "ThrowDiceMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
