var GetUserSongDisksMessageComposer = class {
  static {
    __name(this, "GetUserSongDisksMessageComposer");
  }
  _array = [];
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
