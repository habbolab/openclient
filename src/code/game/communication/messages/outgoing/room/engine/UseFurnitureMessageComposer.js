var UseFurnitureMessageComposer = class {
  static {
    __name(this, "UseFurnitureMessageComposer");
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
