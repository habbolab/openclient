var ObjectRemoveMessageParser = class {
  static {
    __name(this, "ObjectRemoveMessageParser");
  }
  _id = 0;
  _isExpired = false;
  _pickerId = 0;
  _delay = 0;
  _byInvisibleFurniManager = false;
  get id() {
    return this._id;
  }
  get isExpired() {
    return this._isExpired;
  }
  get pickerId() {
    return this._pickerId;
  }
  get delay() {
    return this._delay;
  }
  get byInvisibleFurniManager() {
    return this._byInvisibleFurniManager;
  }
  flush() {
    this._id = 0;
    this._delay = 0;
    this._byInvisibleFurniManager = false;
    return true;
  }
  parse(wrapper) {
    return wrapper
      ? ((this._id = Number(wrapper.readString()) | 0),
        (this._isExpired = wrapper.readBoolean()),
        (this._pickerId = wrapper.readInteger()),
        (this._delay = wrapper.readInteger()),
        (this._byInvisibleFurniManager = wrapper.readBoolean()),
        true)
      : false;
  }
};
