var CancelGroupInvitationMessageComposer = class {
  static {
    __name(this, "CancelGroupInvitationMessageComposer");
  }
  _data;
  constructor(groupId, userId) {
    this._data = [groupId | 0, userId | 0];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
