var Game2StageEndingMessageParser = class {
  static {
    __name(this, "Game2StageEndingMessageParser");
  }
  _timeToNextState = -1;
  flush() {
    this._timeToNextState = -1;
    return true;
  }
  parse(wrapper) {
    this._timeToNextState = wrapper.readInteger();
    return true;
  }
  get timeToNextState() {
    return this._timeToNextState;
  }
};
