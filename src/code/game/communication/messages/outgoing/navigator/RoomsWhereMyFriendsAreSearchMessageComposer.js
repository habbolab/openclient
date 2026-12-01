var RoomsWhereMyFriendsAreSearchMessageComposer = class {
  static {
    __name(this, "RoomsWhereMyFriendsAreSearchMessageComposer");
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
