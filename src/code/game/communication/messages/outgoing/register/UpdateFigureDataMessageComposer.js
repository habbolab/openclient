var UpdateFigureDataMessageComposer = class {
  static {
    __name(this, "UpdateFigureDataMessageComposer");
  }
  _data = [];
  constructor(figure, gender) {
    this._data.push(gender);
    this._data.push(figure);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
