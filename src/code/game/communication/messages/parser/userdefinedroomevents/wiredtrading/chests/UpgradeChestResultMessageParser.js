var UpgradeChestResultMessageParser = class {
  static {
    __name(this, "UpgradeChestResultMessageParser");
  }
  static SUCCESS = 0;
  _chestId = 0;
  _resultCode = 0;
  flush() {
    this._chestId = 0;
    this._resultCode = 0;
    return true;
  }
  parse(wrapper) {
    this._chestId = wrapper.readInteger();
    this._resultCode = wrapper.readInteger();
    return true;
  }
  get chestId() {
    return this._chestId;
  }
  get resultCode() {
    return this._resultCode;
  }
};
