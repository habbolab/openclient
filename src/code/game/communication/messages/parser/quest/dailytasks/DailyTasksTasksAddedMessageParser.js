var DailyTasksTasksAddedMessageParser = class {
  static {
    __name(this, "DailyTasksTasksAddedMessageParser");
  }
  _tasks = null;
  get tasks() {
    return this._tasks;
  }
  flush() {
    this._tasks = null;
    return true;
  }
  parse(wrapper) {
    this._tasks = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tasks.push(new DailyTaskInfo(wrapper));
    return true;
  }
};
