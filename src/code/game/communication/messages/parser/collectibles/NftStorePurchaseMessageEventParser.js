var NftStorePurchaseMessageEventParser = class {
  static {
    __name(this, "NftStorePurchaseMessageEventParser");
  }
  static PURCHASE_RESULT_FAILED = 1;
  static RESULT_SUCCESS = 0;
  _result = 0;
  get result() {
    return this._result;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._result = wrapper.readShort();
    return true;
  }
};
