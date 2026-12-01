var UpdateFigureDataMessageComposer = class {
  static {
    __name(this, "UpdateFigureDataMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(t);
    this._data.push(e);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
