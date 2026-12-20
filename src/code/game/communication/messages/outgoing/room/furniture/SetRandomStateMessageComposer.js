var SetRandomStateMessageComposer = class {
  static {
    __name(this, "SetRandomStateMessageComposer");
  }
  constructor(objectId, param = 0) {
    this._objectId = objectId;
    this._param = param;
  }
  getMessageArray() {
    return [this._objectId, this._param];
  }
  dispose() {}
};
