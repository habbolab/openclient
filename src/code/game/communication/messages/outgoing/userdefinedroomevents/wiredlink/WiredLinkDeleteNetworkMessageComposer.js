var WiredLinkDeleteNetworkMessageComposer = class {
  static {
    __name(this, "WiredLinkDeleteNetworkMessageComposer");
  }
  _array;
  constructor(e, t) {
    this._array = [e | 0, t];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
