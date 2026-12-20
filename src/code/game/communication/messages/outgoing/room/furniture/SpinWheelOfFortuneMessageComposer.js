var SpinWheelOfFortuneMessageComposer = class {
  static {
    __name(this, "SpinWheelOfFortuneMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
