var ClickFurniMessageComposer = class {
  static {
    __name(this, "ClickFurniMessageComposer");
  }
  constructor(e, t = 0) {
    this._objectId = e;
    this._type = t;
  }
  getMessageArray() {
    return [this._objectId, this._type];
  }
  dispose() {}
};
