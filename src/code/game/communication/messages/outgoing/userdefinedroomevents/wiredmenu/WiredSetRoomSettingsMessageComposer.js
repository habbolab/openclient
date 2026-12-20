var WiredSetRoomSettingsMessageComposer = class {
  static {
    __name(this, "WiredSetRoomSettingsMessageComposer");
  }
  _data = [];
  constructor(modifyPermissionMask, readPermissionMask, timezone) {
    this._data.push(modifyPermissionMask);
    this._data.push(readPermissionMask);
    this._data.push(timezone);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
