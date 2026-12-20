var NftTransferFeeMessageEventParser = class {
  static {
    __name(this, "NftTransferFeeMessageEventParser");
  }
  _transferFee = 0;
  get transferFee() {
    return this._transferFee;
  }
  flush() {
    this._transferFee = 0;
    return true;
  }
  parse(wrapper) {
    this._transferFee = wrapper.readInteger();
    return true;
  }
};
