var GetSongInfoMessageComposer = class {
  static {
    __name(this, "GetSongInfoMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e.length);
    for (let t of e) this._array.push(t);
  }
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
