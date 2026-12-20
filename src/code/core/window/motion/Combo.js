var Combo = class extends Motion {
  static {
    __name(this, "Combo");
  }
  _runningMotions = [];
  _completedMotions = [];
  constructor(...e) {
    super(e.length > 0 ? (e[0]?.target ?? null) : null);
    for (let t of e) this._runningMotions.push(t);
  }
  start() {
    super.start();
    for (let e of this._runningMotions) e.start();
  }
  tick(e) {
    super.tick(e);
    let t = this._completedMotions.pop();
    for (; t;) {
      let index = this._runningMotions.indexOf(t);
      if (index >= 0) {
        this._runningMotions.splice(index, 1);
      }
      if (t.running) {
        t.stop();
      }
      t = this._completedMotions.pop();
    }
    for (let r of this._runningMotions) {
      if (r.running) {
        r.tick(e);
      }
      if (r.complete) {
        this._completedMotions.push(r);
      }
    }
    if (this._runningMotions.length > 0) {
      for (let r of this._runningMotions)
        if (((this._target = r.target), this._target && !this._target.disposed)) break;
      this._complete = false;
      return;
    }
    this._complete = true;
  }
};
