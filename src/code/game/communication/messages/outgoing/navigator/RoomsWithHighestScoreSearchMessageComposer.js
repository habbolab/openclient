var RoomsWithHighestScoreSearchMessageComposer = class {
  static {
    __name(this, "RoomsWithHighestScoreSearchMessageComposer");
  }
  _data = [];
  constructor(adIndex) {
    this._data.push(adIndex);
  }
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
