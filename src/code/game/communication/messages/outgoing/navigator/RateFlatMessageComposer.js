var RateFlatMessageComposer = class {
  static {
    __name(this, "RateFlatMessageComposer");
  }
  _data = [];
  constructor(rating) {
    this._data.push(rating);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
