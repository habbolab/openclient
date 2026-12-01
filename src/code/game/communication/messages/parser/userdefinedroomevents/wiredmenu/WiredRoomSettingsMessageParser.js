var WiredRoomSettingsMessageParser = class {
  static {
    __name(this, "WiredRoomSettingsMessageParser");
  }
  _modifyPermissionMask = 0;
  _readPermissionMask = 0;
  _timezone = "";
  flush() {
    this._modifyPermissionMask = 0;
    this._readPermissionMask = 0;
    this._timezone = "";
    return true;
  }
  parse(e) {
    this._modifyPermissionMask = e.readInteger();
    this._readPermissionMask = e.readInteger();
    this._timezone = e.readString();
    return true;
  }
  get modifyPermissionMask() {
    return this._modifyPermissionMask;
  }
  get readPermissionMask() {
    return this._readPermissionMask;
  }
  get timezone() {
    return this._timezone;
  }
};
