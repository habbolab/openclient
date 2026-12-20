var RedeemNftLootBoxResultMessageEventParser = class {
  static {
    __name(this, "RedeemNftLootBoxResultMessageEventParser");
  }
  _resultCode = 0;
  get success() {
    return this._resultCode === 0;
  }
  get fail() {
    return this._resultCode === 1;
  }
  get notInStarDustWallet() {
    return this._resultCode === 2;
  }
  get resultCode() {
    return this._resultCode;
  }
  flush() {
    this._resultCode = 0;
    return true;
  }
  parse(wrapper) {
    this._resultCode = wrapper.readShort();
    return true;
  }
};
