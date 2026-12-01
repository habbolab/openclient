var SecondsUntilMessageParser = class {
  static {
    __name(this, "SecondsUntilMessageParser");
  }
  _timeStr = "";
  _secondsUntil = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._timeStr = e.readString();
    this._secondsUntil = e.readInteger();
    return true;
  }
  get timeStr() {
    return this._timeStr;
  }
  get secondsUntil() {
    return this._secondsUntil;
  }
};
