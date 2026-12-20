var Game2StageRunningMessageParser = class {
  static {
    __name(this, "Game2StageRunningMessageParser");
  }
  _timeToStageEnd = -1;
  flush() {
    this._timeToStageEnd = -1;
    return true;
  }
  parse(wrapper) {
    this._timeToStageEnd = wrapper.readInteger();
    return true;
  }
  get timeToStageEnd() {
    return this._timeToStageEnd;
  }
};
