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
  parse(e) {
    this._playerSilver = e.readInteger();
    this._otherPlayerSilver = e.readInteger();
    return true;
  }
  get playerSilver() {
    return this._playerSilver;
  }
  get otherPlayerSilver() {
    return this._otherPlayerSilver;
  }
};
