var SecondsUntilMessageParser = class {
  static {
    __name(this, "SecondsUntilMessageParser");
  }
  _timeStr = "";
  _secondsUntil = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._timeStr = wrapper.readString();
    this._secondsUntil = wrapper.readInteger();
    return true;
  }
  get timeStr() {
    return this._timeStr;
  }
  get secondsUntil() {
    return this._secondsUntil;
  }
};
