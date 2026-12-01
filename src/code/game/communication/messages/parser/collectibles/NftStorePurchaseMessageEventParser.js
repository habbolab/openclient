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
  parse(e) {
    this._result = e.readShort();
    return true;
  }
};
