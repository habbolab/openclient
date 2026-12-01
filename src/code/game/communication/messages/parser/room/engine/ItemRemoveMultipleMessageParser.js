var ItemRemoveMultipleMessageParser = class {
  static {
    __name(this, "ItemRemoveMultipleMessageParser");
  }
  _itemIds = [];
  _pickerId = 0;
  _byInvisibleFurniManager = false;
  get itemIds() {
    return this._itemIds;
  }
  get pickerId() {
    return this._pickerId;
  }
  get byInvisibleFurniManager() {
    return this._byInvisibleFurniManager;
  }
  flush() {
    this._itemIds = [];
    this._pickerId = 0;
    this._byInvisibleFurniManager = false;
    return true;
  }
  parse(e) {
    if (!e) return false;
    let t = e.readInteger();
    this._itemIds = [];
    for (let r = 0; r < t; r++) this._itemIds.push(e.readInteger());
    this._pickerId = e.readInteger();
    this._byInvisibleFurniManager = e.readBoolean();
    return true;
  }
};
