var UseFurnitureMessageComposer = class {
  static {
    __name(this, "UseFurnitureMessageComposer");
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
