var CollectibleMintTokenCountMessageEventParser = class {
  static {
    __name(this, "CollectibleMintTokenCountMessageEventParser");
  }
  _totalTokens = 0;
  get totalTokens() {
    return this._totalTokens;
  }
  flush() {
    this._totalTokens = 0;
    return true;
  }
  parse(wrapper) {
    this._totalTokens = wrapper.readInteger();
    return true;
  }
};
