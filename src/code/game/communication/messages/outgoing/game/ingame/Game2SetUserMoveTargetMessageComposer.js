var Game2SetUserMoveTargetMessageComposer = class {
  static {
    __name(this, "Game2SetUserMoveTargetMessageComposer");
  }
  _data = [];
  constructor(targetX, targetY, turnNumber, subturn) {
    this._data.push(targetX);
    this._data.push(targetY);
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
