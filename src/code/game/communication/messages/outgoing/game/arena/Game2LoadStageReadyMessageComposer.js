var Game2LoadStageReadyMessageComposer = class {
  static {
    __name(this, "Game2LoadStageReadyMessageComposer");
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
