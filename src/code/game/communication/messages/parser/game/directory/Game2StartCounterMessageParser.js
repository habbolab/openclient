var Game2StartCounterMessageParser = class {
  static {
    __name(this, "Game2StartCounterMessageParser");
  }
  _countDownLength = 0;
  flush() {
    return false;
  }
  parse(wrapper) {
    this._countDownLength = wrapper.readInteger();
    return true;
  }
  get countDownLength() {
    return this._countDownLength;
  }
};
