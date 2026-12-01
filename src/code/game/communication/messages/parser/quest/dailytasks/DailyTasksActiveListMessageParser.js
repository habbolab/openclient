var DailyTasksActiveListMessageParser = class {
  static {
    __name(this, "DailyTasksActiveListMessageParser");
  }
  _tasks = null;
  get tasks() {
    return this._tasks;
  }
  flush() {
    this._tasks = null;
    return true;
  }
  parse(e) {
    this._tasks = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._tasks.push(new DailyTaskInfo(e));
    return true;
  }
};
