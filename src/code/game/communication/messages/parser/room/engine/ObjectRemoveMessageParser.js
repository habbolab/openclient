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
  parse(e) {
    return e
      ? ((this._id = Number(e.readString()) | 0),
        (this._isExpired = e.readBoolean()),
        (this._pickerId = e.readInteger()),
        (this._delay = e.readInteger()),
        (this._byInvisibleFurniManager = e.readBoolean()),
        true)
      : false;
  }
};
