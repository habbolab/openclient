var MoveWallItemMessageComposer = class {
  static {
    __name(this, "MoveWallItemMessageComposer");
  }
  _data = [];
  constructor(e, t, r) {
    this._data.push(e);
    this._data.push(r);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
