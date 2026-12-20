var MarketplaceClearOwnHistoryResultParser = class {
  static {
    __name(this, "MarketplaceClearOwnHistoryResultParser");
  }
  _success = false;
  get success() {
    return this._success;
  }
  flush() {
    this._success = false;
    return true;
  }
  parse(wrapper) {
    this._success = wrapper.readBoolean();
    return true;
  }
};
