var GetNftClaimsMessageComposer = class {
  static {
    __name(this, "GetNftClaimsMessageComposer");
  }
  _data = [];
  constructor(walletAddress) {
    this._data.push(walletAddress);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
