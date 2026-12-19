var CancelGroupInvitationMessageComposer = class {
  static {
    __name(this, "CancelGroupInvitationMessageComposer");
  }
  _data;
  constructor(e, t) {
    this._data = [e | 0, t | 0];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
