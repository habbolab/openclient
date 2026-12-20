var DiceOffMessageComposer = class {
  static {
    __name(this, "DiceOffMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
