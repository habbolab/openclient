var GetOfficialSongIdMessageComposer = class {
  static {
    __name(this, "GetOfficialSongIdMessageComposer");
  }
  _array = [];
  constructor(songId) {
    this._array.push(songId);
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
