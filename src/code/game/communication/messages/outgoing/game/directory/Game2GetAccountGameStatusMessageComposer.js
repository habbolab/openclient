var Game2GetAccountGameStatusMessageComposer = class {
  static {
    __name(this, "Game2GetAccountGameStatusMessageComposer");
  }
  _data = [];
  constructor(gameType) {
    this._data.push(gameType);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
