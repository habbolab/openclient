var Game2StartSnowWarMessageComposer = class {
  static {
    __name(this, "Game2StartSnowWarMessageComposer");
  }
  _data = [];
  constructor(unknownArgument) {
    this._data.push(unknownArgument);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
