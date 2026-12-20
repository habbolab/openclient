var Game2LoadStageReadyMessageComposer = class {
  static {
    __name(this, "Game2LoadStageReadyMessageComposer");
  }
  _data = [];
  constructor(progress) {
    this._data.push(progress);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
