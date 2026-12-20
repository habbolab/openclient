var RespondToGroupInvitationMessageComposer = class {
  static {
    __name(this, "RespondToGroupInvitationMessageComposer");
  }
  _data;
  constructor(groupId, t) {
    this._data = [groupId | 0, t | 0];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
