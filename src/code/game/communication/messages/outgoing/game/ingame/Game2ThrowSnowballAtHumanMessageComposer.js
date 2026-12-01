var Game2ThrowSnowballAtHumanMessageComposer = class {
  static {
    __name(this, "Game2ThrowSnowballAtHumanMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
