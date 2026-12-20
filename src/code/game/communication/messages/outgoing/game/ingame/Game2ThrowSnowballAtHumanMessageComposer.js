var Game2ThrowSnowballAtHumanMessageComposer = class {
  static {
    __name(this, "Game2ThrowSnowballAtHumanMessageComposer");
  }
  _data = [];
  constructor(e, t, turnNumber, subturn) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(turnNumber);
    this._data.push(subturn);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
