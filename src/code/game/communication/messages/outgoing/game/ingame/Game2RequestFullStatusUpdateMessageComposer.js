var Game2RequestFullStatusUpdateMessageComposer = class {
  static {
    __name(this, "Game2RequestFullStatusUpdateMessageComposer");
  }
  _data = [];
  constructor(reason) {
    this._data.push(reason);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
