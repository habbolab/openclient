var DiceOffMessageComposer = class {
  static {
    __name(this, "DiceOffMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
