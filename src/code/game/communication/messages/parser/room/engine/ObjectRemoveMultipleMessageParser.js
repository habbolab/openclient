var ObjectRemoveMultipleMessageParser = class {
  static {
    __name(this, "ObjectRemoveMultipleMessageParser");
  }
  _ids = [];
  _pickerId = 0;
  _byInvisibleFurniManager = false;
  get ids() {
    return this._ids;
  }
  get pickerId() {
    return this._pickerId;
  }
  get byInvisibleFurniManager() {
    return this._byInvisibleFurniManager;
  }
  flush() {
    this._ids = [];
    this._pickerId = 0;
    this._byInvisibleFurniManager = false;
    return true;
  }
  parse(e) {
    if (!e) return false;
    let t = e.readInteger();
    this._ids = [];
    for (let r = 0; r < t; r++) this._ids.push(e.readInteger());
    this._pickerId = e.readInteger();
    this._byInvisibleFurniManager = e.readBoolean();
    return true;
  }
};
