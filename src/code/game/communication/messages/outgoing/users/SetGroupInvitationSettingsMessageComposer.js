var SetGroupInvitationSettingsMessageComposer = class {
  static {
    __name(this, "SetGroupInvitationSettingsMessageComposer");
  }
  _data;
  constructor(e) {
    this._data = [e | 0];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
