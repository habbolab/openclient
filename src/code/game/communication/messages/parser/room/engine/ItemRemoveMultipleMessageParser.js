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
  parse(wrapper) {
    if (!wrapper) return false;
    let count = wrapper.readInteger();
    this._itemIds = [];
    for (let i = 0; i < count; i++) this._itemIds.push(wrapper.readInteger());
    this._pickerId = wrapper.readInteger();
    this._byInvisibleFurniManager = wrapper.readBoolean();
    return true;
  }
};
