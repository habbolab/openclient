var Game2MakeSnowballMessageComposer = class {
  static {
    __name(this, "Game2MakeSnowballMessageComposer");
  }
  _data = [];
  constructor(turnNumber, subturn) {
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
