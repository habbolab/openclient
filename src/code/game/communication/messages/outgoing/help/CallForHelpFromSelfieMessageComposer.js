var CallForHelpFromSelfieMessageComposer = class {
  static {
    __name(this, "CallForHelpFromSelfieMessageComposer");
  }
  _data = [];
  constructor(extraDataId, t, r, message, s) {
    this._data = [extraDataId, t, r, message, s];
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
