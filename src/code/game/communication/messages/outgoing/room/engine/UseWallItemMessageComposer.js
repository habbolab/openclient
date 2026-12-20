var UseWallItemMessageComposer = class {
  static {
    __name(this, "UseWallItemMessageComposer");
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
