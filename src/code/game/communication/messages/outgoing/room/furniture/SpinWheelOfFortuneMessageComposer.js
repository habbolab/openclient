var SpinWheelOfFortuneMessageComposer = class {
  static {
    __name(this, "SpinWheelOfFortuneMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
