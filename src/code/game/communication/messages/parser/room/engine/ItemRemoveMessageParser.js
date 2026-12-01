var ItemRemoveMessageParser = class {
  static {
    __name(this, "ItemRemoveMessageParser");
  }
  _itemId = 0;
  _pickerId = -1;
  _byInvisibleFurniManager = false;
  get itemId() {
    return this._itemId;
  }
  get pickerId() {
    return this._pickerId;
  }
  get byInvisibleFurniManager() {
    return this._byInvisibleFurniManager;
  }
  flush() {
    this._itemId = 0;
    this._byInvisibleFurniManager = false;
    return true;
  }
  parse(e) {
    return e
      ? ((this._itemId = Number(e.readString()) | 0),
        (this._pickerId = e.readInteger()),
        (this._byInvisibleFurniManager = e.readBoolean()),
        true)
      : false;
  }
};
