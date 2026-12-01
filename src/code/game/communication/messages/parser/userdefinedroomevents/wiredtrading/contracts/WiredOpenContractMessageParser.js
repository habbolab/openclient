var WiredOpenContractMessageParser = class {
  static {
    __name(this, "WiredOpenContractMessageParser");
  }
  _contractId = 0;
  flush() {
    this._contractId = 0;
    return true;
  }
  parse(e) {
    this._contractId = e.readInteger();
    return true;
  }
  get contractId() {
    return this._contractId;
  }
};
