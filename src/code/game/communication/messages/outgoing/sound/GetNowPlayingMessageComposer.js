var GetNowPlayingMessageComposer = class {
  static {
    __name(this, "GetNowPlayingMessageComposer");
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
