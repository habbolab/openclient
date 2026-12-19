var GetGroupInvitationSettingsMessageComposer = class {
  static {
    __name(this, "GetGroupInvitationSettingsMessageComposer");
  }
  _data;
  constructor() {
    this._data = [];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
