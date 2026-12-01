var Game2StartCounterMessageParser = class {
  static {
    __name(this, "Game2StartCounterMessageParser");
  }
  _countDownLength = 0;
  flush() {
    return false;
  }
  parse(e) {
    this._countDownLength = e.readInteger();
    return true;
  }
  get countDownLength() {
    return this._countDownLength;
  }
};
