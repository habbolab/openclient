var OpenFlatConnectionMessageComposer = class {
  static {
    __name(this, "OpenFlatConnectionMessageComposer");
  }
  _message;
  constructor(e, t = "", r = -1) {
    this._message = [e, t, r];
  }
  getMessageArray() {
    return this._message ?? [];
  }
  dispose() {
    this._message = null;
  }
};
