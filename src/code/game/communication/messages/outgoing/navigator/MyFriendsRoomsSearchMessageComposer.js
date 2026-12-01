var MyFriendsRoomsSearchMessageComposer = class {
  static {
    __name(this, "MyFriendsRoomsSearchMessageComposer");
  }
  _data = [];
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
