var GetJukeboxPlayListMessageComposer = class {
  static {
    __name(this, "GetJukeboxPlayListMessageComposer");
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
