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
  parse(wrapper) {
    this._modifyPermissionMask = wrapper.readInteger();
    this._readPermissionMask = wrapper.readInteger();
    this._timezone = wrapper.readString();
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
