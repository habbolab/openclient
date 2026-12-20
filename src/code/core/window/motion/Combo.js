var Combo = class extends Motion {
  static {
    __name(this, "Combo");
  }
  _runningMotions = [];
  _completedMotions = [];
  constructor(...motions) {
    super(motions.length > 0 ? (motions[0]?.target ?? null) : null);
    for (let motion of motions) this._runningMotions.push(motion);
  }
  start() {
    super.start();
    for (let motion of this._runningMotions) motion.start();
  }
  tick(now) {
    super.tick(now);
    let completedMotion = this._completedMotions.pop();
    for (; completedMotion;) {
      let index = this._runningMotions.indexOf(completedMotion);
      if (index >= 0) {
        this._runningMotions.splice(index, 1);
      }
      if (completedMotion.running) {
        completedMotion.stop();
      }
      completedMotion = this._completedMotions.pop();
    }
    for (let motion of this._runningMotions) {
      if (motion.running) {
        motion.tick(now);
      }
      if (motion.complete) {
        this._completedMotions.push(motion);
      }
    }
    if (this._runningMotions.length > 0) {
      for (let motion of this._runningMotions)
        if (((this._target = motion.target), this._target && !this._target.disposed)) break;
      this._complete = false;
      return;
    }
    this._complete = true;
  }
};
