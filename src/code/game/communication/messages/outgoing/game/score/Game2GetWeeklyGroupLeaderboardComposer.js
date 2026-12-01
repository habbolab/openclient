var Game2GetWeeklyGroupLeaderboardComposer = class {
  static {
    __name(this, "Game2GetWeeklyGroupLeaderboardComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
    this._data.push(s);
    this._data.push(o);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
