var ProfilerAgentTask = class {
  constructor(e, t = "") {
    this._name = e;
    this._caption = t;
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
  set caption(e) {
    this._caption = e;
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
  set paused(e) {
    this._paused = e;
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
  addSubTask(e) {
    if (this.getSubTaskByName(e.name) != null)
      throw new Error(`Component profiler task with name "${e.name}" already exists!`);
    this._children.push(e);
  }
  removeSubTask(e) {
    let t = this._children.indexOf(e);
    if (t >= 0) {
      this._children.splice(t, 1);
    }
    return e;
  }
  getSubTaskAt(e) {
    return this._children[e];
  }
  getSubTaskByName(e) {
    return this._children.find((t) => t.name === e) ?? null;
  }
};
