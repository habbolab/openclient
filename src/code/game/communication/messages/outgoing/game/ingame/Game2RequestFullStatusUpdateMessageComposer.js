var Game2RequestFullStatusUpdateMessageComposer = class {
  static {
    __name(this, "Game2RequestFullStatusUpdateMessageComposer");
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
