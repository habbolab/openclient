var Game2ThrowSnowballAtHumanMessageComposer = class {
  static {
    __name(this, "Game2ThrowSnowballAtHumanMessageComposer");
  }
  _data = [];
  constructor(targetGameObjectId, trajectory, turnNumber, subturn) {
    this._data.push(targetGameObjectId);
    this._data.push(trajectory);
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
