var InterstitialShownMessageComposer = class {
  static {
    __name(this, "InterstitialShownMessageComposer");
  }
  _data = [];
  dispose() {
    this._data = null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
