var OpenFlatConnectionMessageComposer = class {
  static {
    __name(this, "OpenFlatConnectionMessageComposer");
  }
  _message;
  constructor(roomId, password = "", r = -1) {
    this._message = [roomId, password, r];
  }
  getMessageArray() {
    return this._message ?? [];
  }
  dispose() {
    this._message = null;
  }
};
