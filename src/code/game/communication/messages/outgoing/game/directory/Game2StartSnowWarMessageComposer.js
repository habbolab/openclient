var Game2StartSnowWarMessageComposer = class {
  static {
    __name(this, "Game2StartSnowWarMessageComposer");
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
