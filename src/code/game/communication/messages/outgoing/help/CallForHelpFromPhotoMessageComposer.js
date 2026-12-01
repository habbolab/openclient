var CallForHelpFromPhotoMessageComposer = class {
  static {
    __name(this, "CallForHelpFromPhotoMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o, d) {
    this._data = [e, t, r, a, s, o, d];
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
