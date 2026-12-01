var BreedPetsMessageComposer = class {
  static {
    __name(this, "BreedPetsMessageComposer");
  }
  static STATE_START = 0;
  static STATE_CANCEL = 1;
  static STATE_ACCEPT = 2;
  _data = [];
  constructor(e, t, r) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
