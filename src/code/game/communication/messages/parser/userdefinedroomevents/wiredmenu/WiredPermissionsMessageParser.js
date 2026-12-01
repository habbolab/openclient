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
  parse(e) {
    this._canModify = e.readBoolean();
    this._canRead = e.readBoolean();
    return true;
  }
  get canModify() {
    return this._canModify;
  }
  get canRead() {
    return this._canRead;
  }
};
