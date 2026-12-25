var OpenFlatConnectionMessageComposer = class {
  static {
    __name(this, "OpenFlatConnectionMessageComposer");
  }
  _message;
  constructor(roomId, password = "", unknownArgument = -1) {
    this._message = [roomId, password, unknownArgument];
  }
  getMessageArray() {
    return this._message ?? [];
  }
  dispose() {
    this._message = null;
  }
};
