var UpdateFloorPropertiesMessageComposer = class {
  static {
    __name(this, "UpdateFloorPropertiesMessageComposer");
  }
  _data;
  constructor(e, t = -1, r = -1, a = -1, s = -1, o = -1, d = -1) {
    if (t === -1 && r === -1 && a === -1 && s === -1 && o === -1) {
      this._data = [e];
    } else {
      if (d === -1) {
        this._data = [e, t, r, a, s, o];
      } else {
        this._data = [e, t, r, a, s, o, d];
      }
    }
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
