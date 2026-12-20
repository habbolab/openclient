var TradeSilverSetParser = class {
  static {
    __name(this, "TradeSilverSetParser");
  }
  _otherPlayerSilver = -1;
  _playerSilver = -1;
  flush() {
    this._playerSilver = -1;
    this._otherPlayerSilver = -1;
    return true;
  }
  parse(wrapper) {
    this._playerSilver = wrapper.readInteger();
    this._otherPlayerSilver = wrapper.readInteger();
    return true;
  }
  get playerSilver() {
    return this._playerSilver;
  }
  get otherPlayerSilver() {
    return this._otherPlayerSilver;
  }
};
