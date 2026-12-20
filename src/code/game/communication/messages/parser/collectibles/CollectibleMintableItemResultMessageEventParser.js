var CollectibleMintableItemResultMessageEventParser = class {
  static {
    __name(this, "CollectibleMintableItemResultMessageEventParser");
  }
  static PURCHASE_RESULT_FAILED = 0;
  static RESULT_LIMIT_REACHED = 2;
  static RESULT_SUCCESS = 1;
  _mintResult = 0;
  get mintResult() {
    return this._mintResult;
  }
  flush() {
    this._mintResult = 0;
    return true;
  }
  parse(wrapper) {
    this._mintResult = wrapper.readShort();
    return true;
  }
};
