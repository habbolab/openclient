var Game2UserBlockedMessageParser = class {
  static {
    __name(this, "Game2UserBlockedMessageParser");
  }
  _playerBlockLength = 0;
  flush() {
    this._playerBlockLength = 0;
    return true;
  }
  parse(e) {
    this._playerBlockLength = e.readInteger();
    return true;
  }
  get playerBlockLength() {
    return this._playerBlockLength;
  }
};
