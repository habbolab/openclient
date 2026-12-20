var WiredPermissionsMessageParser = class {
  static {
    __name(this, "WiredPermissionsMessageParser");
  }
  _canModify = false;
  _canRead = false;
  flush() {
    this._canModify = false;
    this._canRead = false;
    return true;
  }
  parse(wrapper) {
    this._canModify = wrapper.readBoolean();
    this._canRead = wrapper.readBoolean();
    return true;
  }
  get canModify() {
    return this._canModify;
  }
  get canRead() {
    return this._canRead;
  }
};
