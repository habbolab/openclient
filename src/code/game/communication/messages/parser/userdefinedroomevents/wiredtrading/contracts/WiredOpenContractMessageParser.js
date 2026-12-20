var WiredOpenContractMessageParser = class {
  static {
    __name(this, "WiredOpenContractMessageParser");
  }
  _contractId = 0;
  flush() {
    this._contractId = 0;
    return true;
  }
  parse(wrapper) {
    this._contractId = wrapper.readInteger();
    return true;
  }
  get contractId() {
    return this._contractId;
  }
};
