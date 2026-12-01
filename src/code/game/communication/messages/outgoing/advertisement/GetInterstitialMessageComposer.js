var GetInterstitialMessageComposer = class {
  static {
    __name(this, "GetInterstitialMessageComposer");
  }
  _data = [];
  dispose() {
    this._data = null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
