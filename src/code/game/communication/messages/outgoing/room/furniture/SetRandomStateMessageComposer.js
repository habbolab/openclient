var SetRandomStateMessageComposer = class {
  static {
    __name(this, "SetRandomStateMessageComposer");
  }
  constructor(e, t = 0) {
    this._objectId = e;
    this._param = t;
  }
  getMessageArray() {
    return [this._objectId, this._param];
  }
  dispose() {}
};
