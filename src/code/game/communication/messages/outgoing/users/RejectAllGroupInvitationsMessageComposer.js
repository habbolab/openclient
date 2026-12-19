var RejectAllGroupInvitationsMessageComposer = class {
  static {
    __name(this, "RejectAllGroupInvitationsMessageComposer");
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
