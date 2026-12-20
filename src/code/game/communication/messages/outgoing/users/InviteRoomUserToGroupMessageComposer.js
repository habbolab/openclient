var InviteRoomUserToGroupMessageComposer = class {
  static {
    __name(this, "InviteRoomUserToGroupMessageComposer");
  }
  _data;
  constructor(userId) {
    this._data = [userId | 0];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
