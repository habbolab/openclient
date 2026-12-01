var DailyTasksTaskUpdateMessageParser = class {
  static {
    __name(this, "DailyTasksTaskUpdateMessageParser");
  }
  _taskId = 0;
  _repeats = 0;
  _status = 0;
  _secondsLeft = 0;
  get taskId() {
    return this._taskId;
  }
  get repeats() {
    return this._repeats;
  }
  get status() {
    return this._status;
  }
  get secondsLeft() {
    return this._secondsLeft;
  }
  flush() {
    this._taskId = 0;
    this._repeats = 0;
    this._status = 0;
    this._secondsLeft = 0;
    return true;
  }
  parse(e) {
    this._taskId = e.readLong();
    this._repeats = e.readInteger();
    this._status = e.readByte();
    this._secondsLeft = e.readInteger();
    return true;
  }
};
