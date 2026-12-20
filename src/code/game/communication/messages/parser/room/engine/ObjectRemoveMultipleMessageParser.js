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
  parse(wrapper) {
    if (!wrapper) return false;
    let count = wrapper.readInteger();
    this._ids = [];
    for (let i = 0; i < count; i++) this._ids.push(wrapper.readInteger());
    this._pickerId = wrapper.readInteger();
    this._byInvisibleFurniManager = wrapper.readBoolean();
    return true;
  }
};
