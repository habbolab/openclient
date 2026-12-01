var WiredContractUpdateResultMessageParser = class {
  static {
    __name(this, "WiredContractUpdateResultMessageParser");
  }
  _contractId = 0;
  _failCode = null;
  _isSuccess = false;
  flush() {
    this._contractId = 0;
    this._isSuccess = false;
    this._failCode = null;
    return true;
  }
  parse(e) {
    this._contractId = e.readInteger();
    this._isSuccess = e.readBoolean();
    this._failCode = e.readString();
    return true;
  }
  get contractId() {
    return this._contractId;
  }
  get isSuccess() {
    return this._isSuccess;
  }
  get failCode() {
    return this._failCode;
  }
};
