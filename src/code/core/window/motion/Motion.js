var Motion = class {
  static {
    __name(this, "Motion");
  }
  _target;
  _running = false;
  _complete = true;
  _tag = "";
  constructor(target) {
    this._target = target;
  }
  get running() {
    return this._running && this._target != null && !this._target.disposed;
  }
  get complete() {
    return this._complete;
  }
  set target(target) {
    this._target = target;
  }
  get target() {
    return this._target;
  }
  set tag(tag) {
    this._tag = tag;
  }
  get tag() {
    return this._tag;
  }
  start() {
    this._running = true;
  }
  update(progress) {}
  stop() {
    this._target = null;
    this._running = false;
  }
  tick(now) {}
};
