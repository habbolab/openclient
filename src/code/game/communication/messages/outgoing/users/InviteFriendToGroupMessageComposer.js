var InviteFriendToGroupMessageComposer = class {
  static {
    __name(this, "InviteFriendToGroupMessageComposer");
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
