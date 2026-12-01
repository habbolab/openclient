var Game2PlayAgainMessageComposer = class {
  static {
    __name(this, "Game2PlayAgainMessageComposer");
  }
  _data = [];
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
