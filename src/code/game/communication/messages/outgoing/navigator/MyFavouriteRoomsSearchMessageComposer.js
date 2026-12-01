var MyFavouriteRoomsSearchMessageComposer = class {
  static {
    __name(this, "MyFavouriteRoomsSearchMessageComposer");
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
