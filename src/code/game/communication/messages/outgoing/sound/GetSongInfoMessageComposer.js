var GetSongInfoMessageComposer = class {
  static {
    __name(this, "GetSongInfoMessageComposer");
  }
  _array = [];
  constructor(songIds) {
    this._array.push(songIds.length);
    for (let songId of songIds) this._array.push(songId);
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
