var RespondToGroupInvitationMessageComposer = class {
  static {
    __name(this, "RespondToGroupInvitationMessageComposer");
  }
  _data;
  constructor(groupId, response) {
    this._data = [groupId | 0, response | 0];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
