var Game2WeeklyLeaderboardParser = class extends Game2LeaderboardParser {
  static {
    __name(this, "Game2WeeklyLeaderboardParser");
  }
  _year = -1;
  _week = -1;
  _maxOffset = -1;
  _currentOffset = -1;
  _minutesUntilReset = -1;
  get year() {
    return this._year;
  }
  get week() {
    return this._week;
  }
  get maxOffset() {
    return this._maxOffset;
  }
  get currentOffset() {
    return this._currentOffset;
  }
  get minutesUntilReset() {
    return this._minutesUntilReset;
  }
  flush() {
    this._year = -1;
    this._week = -1;
    this._maxOffset = -1;
    this._currentOffset = -1;
    this._minutesUntilReset = -1;
    return super.flush();
  }
  parse(wrapper) {
    this._year = wrapper.readInteger();
    this._week = wrapper.readInteger();
    this._maxOffset = wrapper.readInteger();
    this._currentOffset = wrapper.readInteger();
    this._minutesUntilReset = wrapper.readInteger();
    return super.parse(wrapper);
  }
};
