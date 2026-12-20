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
  parse(wrapper) {
    return wrapper
      ? ((this._itemId = Number(wrapper.readString()) | 0),
        (this._pickerId = wrapper.readInteger()),
        (this._byInvisibleFurniManager = wrapper.readBoolean()),
        true)
      : false;
  }
};
