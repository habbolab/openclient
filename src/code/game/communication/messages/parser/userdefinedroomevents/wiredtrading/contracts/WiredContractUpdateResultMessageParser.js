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
  parse(wrapper) {
    this._contractId = wrapper.readInteger();
    this._isSuccess = wrapper.readBoolean();
    this._failCode = wrapper.readString();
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
