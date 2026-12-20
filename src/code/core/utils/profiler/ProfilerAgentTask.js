var ProfilerAgentTask = class {
  constructor(name, caption = "") {
    this._name = name;
    this._caption = caption;
  }
  static {
    __name(this, "ProfilerAgentTask");
  }
  _rounds = 0;
  _total = 0;
  _latest = 0;
  _average = 0;
  _running = false;
  _disposed = false;
  _children = [];
  _startTime = 0;
  _paused = false;
  get name() {
    return this._name;
  }
  get rounds() {
    return this._rounds;
  }
  get total() {
    return this._total;
  }
  get latest() {
    return this._latest;
  }
  get average() {
    return this._average;
  }
  get caption() {
    return this._caption;
  }
  set caption(caption) {
    this._caption = caption;
  }
  get running() {
    return this._running;
  }
  get disposed() {
    return this._disposed;
  }
  get paused() {
    return this._paused;
  }
  set paused(paused) {
    this._paused = paused;
  }
  get numSubTasks() {
    return this._children.length;
  }
  dispose() {
    this._disposed = true;
  }
  start() {
    if (!this._running) {
      this._startTime = getTimer();
      this._running = true;
    }
  }
  stop() {
    if (this._running) {
      this._latest = getTimer() - this._startTime;
      this._rounds += 1;
      this._total += this._latest;
      this._average = this._total / this._rounds;
      this._running = false;
    }
  }
  addSubTask(profilerAgentTask) {
    if (this.getSubTaskByName(profilerAgentTask.name) != null)
      throw new Error(`Component profiler task with name "${profilerAgentTask.name}" already exists!`);
    this._children.push(profilerAgentTask);
  }
  removeSubTask(profilerAgentTask) {
    let index = this._children.indexOf(profilerAgentTask);
    if (index >= 0) {
      this._children.splice(index, 1);
    }
    return profilerAgentTask;
  }
  getSubTaskAt(index) {
    return this._children[index];
  }
  getSubTaskByName(name) {
    return this._children.find((task) => task.name === name) ?? null;
  }
};
