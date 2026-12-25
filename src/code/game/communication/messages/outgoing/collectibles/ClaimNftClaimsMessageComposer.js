var ClaimNftClaimsMessageComposer = class {
  static {
    __name(this, "ClaimNftClaimsMessageComposer");
  }
  _data = [];
  constructor(unknownArgument = "", unknownArgument2 = "") {
    this._data.push(unknownArgument);
    this._data.push(unknownArgument2);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
