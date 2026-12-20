var NftTransferAssetsResultMessageEventParser = class {
  static {
    __name(this, "NftTransferAssetsResultMessageEventParser");
  }
  _resultCode = 0;
  get success() {
    return this._resultCode === 0;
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
