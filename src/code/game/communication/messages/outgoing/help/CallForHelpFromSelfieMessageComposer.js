var CallForHelpFromSelfieMessageComposer = class {
  static {
    __name(this, "CallForHelpFromSelfieMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s) {
    this._data = [e, t, r, a, s];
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
