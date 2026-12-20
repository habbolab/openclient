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
  parse(wrapper) {
    this._taskId = wrapper.readLong();
    this._repeats = wrapper.readInteger();
    this._status = wrapper.readByte();
    this._secondsLeft = wrapper.readInteger();
    return true;
  }
};
