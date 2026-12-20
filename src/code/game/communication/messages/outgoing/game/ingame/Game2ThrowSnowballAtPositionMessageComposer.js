var Game2ThrowSnowballAtPositionMessageComposer = class {
  static {
    __name(this, "Game2ThrowSnowballAtPositionMessageComposer");
  }
  _data = [];
  constructor(targetX, targetY, r, turnNumber, subturn) {
    this._data.push(targetX);
    this._data.push(targetY);
    this._data.push(r);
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
