var ClickFurniMessageComposer = class {
  static {
    __name(this, "ClickFurniMessageComposer");
  }
  constructor(objectId, type = 0) {
    this._objectId = objectId;
    this._type = type;
  }
  getMessageArray() {
    return [this._objectId, this._type];
  }
  dispose() {}
};
