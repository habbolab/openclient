var Game2GetTotalGroupLeaderboardComposer = class {
  static {
    __name(this, "Game2GetTotalGroupLeaderboardComposer");
  }
  _data = [];
  constructor(e, t, r, a, s) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
    this._data.push(s);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
