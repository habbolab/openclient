var Game2UserBlockedMessageParser = class {
  static {
    __name(this, "Game2UserBlockedMessageParser");
  }
  _playerBlockLength = 0;
  flush() {
    this._playerBlockLength = 0;
    return true;
  }
  parse(wrapper) {
    this._playerBlockLength = wrapper.readInteger();
    return true;
  }
  get playerBlockLength() {
    return this._playerBlockLength;
  }
};
