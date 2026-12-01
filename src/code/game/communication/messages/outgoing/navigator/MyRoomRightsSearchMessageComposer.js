var MyRoomRightsSearchMessageComposer = class {
  static {
    __name(this, "MyRoomRightsSearchMessageComposer");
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
