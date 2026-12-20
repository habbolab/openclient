var SetGroupInvitationSettingsMessageComposer = class {
  static {
    __name(this, "SetGroupInvitationSettingsMessageComposer");
  }
  _data;
  constructor(mode) {
    this._data = [mode | 0];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
