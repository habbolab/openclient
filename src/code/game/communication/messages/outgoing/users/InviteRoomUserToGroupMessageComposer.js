var InviteRoomUserToGroupMessageComposer = class {
  static {
    __name(this, "InviteRoomUserToGroupMessageComposer");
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
