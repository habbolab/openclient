var ThrowDiceMessageComposer = class {
  static {
    __name(this, "ThrowDiceMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
