var InviteFriendToGroupMessageComposer = class {
  static {
    __name(this, "InviteFriendToGroupMessageComposer");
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
