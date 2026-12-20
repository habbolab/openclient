var VoteForRoomMessageComposer = class {
  static {
    __name(this, "VoteForRoomMessageComposer");
  }
  _data = [];
  constructor(goalCode) {
    this._data.push(goalCode);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
