var Motion = class {
  static {
    __name(this, "Motion");
  }
  _target;
  _running = false;
  _complete = true;
  _tag = "";
  constructor(e) {
    this._target = e;
  }
  get running() {
    return this._running && this._target != null && !this._target.disposed;
  }
  get complete() {
    return this._complete;
  }
  set target(e) {
    this._target = e;
  }
  get target() {
    return this._target;
  }
  set tag(e) {
    this._tag = e;
  }
  get tag() {
    return this._tag;
  }
  start() {
    this._running = true;
  }
  update(e) {}
  stop() {
    this._target = null;
    this._running = false;
  }
  tick(e) {}
};
