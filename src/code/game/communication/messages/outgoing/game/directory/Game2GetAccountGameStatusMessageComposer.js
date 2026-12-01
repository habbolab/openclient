var Game2GetAccountGameStatusMessageComposer = class {
  static {
    __name(this, "Game2GetAccountGameStatusMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
