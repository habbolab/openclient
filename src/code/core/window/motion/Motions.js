var Motions = class Motions {
  static {
    __name(this, "Motions");
  }
  static _QUEUED_MOTIONS = [];
  static _RUNNING_MOTIONS = [];
  static _REMOVED_MOTIONS = [];
  static _timer = null;
  static _IS_UPDATING = false;
  static _TIMER = __name((...e) => {
    Motions._IS_UPDATING = true;
    let t = getTimer();
    let r = Motions._QUEUED_MOTIONS.pop();
    for (; r;) {
      Motions._RUNNING_MOTIONS.push(r);
      r.start();
      r = Motions._QUEUED_MOTIONS.pop();
    }
    for (r = Motions._REMOVED_MOTIONS.pop(); r;) {
      let a = Motions._RUNNING_MOTIONS.indexOf(r);
      if (a >= 0) {
        Motions._RUNNING_MOTIONS.splice(a, 1);
      }
      if (r.running) {
        r.stop();
      }
      r = Motions._REMOVED_MOTIONS.pop();
    }
    for (let a of [...Motions._RUNNING_MOTIONS])
      if (a.running) {
        a.tick(t);
        if (a.complete) {
          Motions.removeMotion(a);
        }
      } else {
        Motions.removeMotion(a);
      }
    if (Motions._RUNNING_MOTIONS.length === 0) {
      Motions.stopMotionTimer();
    }
    Motions._IS_UPDATING = false;
  }, "_TIMER");
  static runMotion(e) {
    if (Motions._RUNNING_MOTIONS.indexOf(e) === -1 && Motions._QUEUED_MOTIONS.indexOf(e) === -1) {
      if (Motions._IS_UPDATING) {
        Motions._QUEUED_MOTIONS.push(e);
      } else {
        Motions._RUNNING_MOTIONS.push(e);
        e.start();
      }
      Motions.startMotionTimer();
    }
    return e;
  }
  static removeMotion(e) {
    let t = Motions._RUNNING_MOTIONS.indexOf(e);
    if (t > -1) {
      if (Motions._IS_UPDATING) {
        if (Motions._REMOVED_MOTIONS.indexOf(e) === -1) {
          Motions._REMOVED_MOTIONS.push(e);
        }
      } else {
        Motions._RUNNING_MOTIONS.splice(t, 1);
        if (e.running) {
          e.stop();
        }
        if (Motions._RUNNING_MOTIONS.length === 0) {
          Motions.stopMotionTimer();
        }
      }
      return;
    }
    t = Motions._QUEUED_MOTIONS.indexOf(e);
    if (t > -1) {
      Motions._QUEUED_MOTIONS.splice(t, 1);
    }
  }
  static getMotionByTag(e) {
    for (let t of Motions._RUNNING_MOTIONS) if (t.tag === e) return t;
    for (let t of Motions._QUEUED_MOTIONS) if (t.tag === e) return t;
    return null;
  }
  static getMotionByTarget(e) {
    for (let t of Motions._RUNNING_MOTIONS) if (t.target === e) return t;
    for (let t of Motions._QUEUED_MOTIONS) if (t.target === e) return t;
    return null;
  }
  static getMotionByTagAndTarget(e, t) {
    for (let r of Motions._RUNNING_MOTIONS) if (r.tag === e && r.target === t) return r;
    for (let r of Motions._QUEUED_MOTIONS) if (r.tag === e && r.target === t) return r;
    return null;
  }
  static get isRunning() {
    return Motions.ensureTimer().running;
  }
  static get isUpdating() {
    return Motions._IS_UPDATING;
  }
  getNumRunningMotions(e) {
    let t = 0;
    for (let r of Motions._RUNNING_MOTIONS)
      if (r.target === e) {
        t++;
      }
    return t;
  }
  static getFrameDelay() {
    let e = Core.instance?.displayObjectContainer_?.stage?.frameRate ?? 60;
    return 1e3 / (e > 0 ? e : 60);
  }
  static ensureTimer() {
    if (!Motions._timer) {
      Motions._timer = new Timer(Motions.getFrameDelay(), 0);
    }
    return Motions._timer;
  }
  static startMotionTimer() {
    let e = Motions.ensureTimer();
    e.delay = Motions.getFrameDelay();
    if (!e.running) {
      e.addEventListener(TimerEvent.TIMER, Motions._TIMER);
      e.start();
    }
  }
  static stopMotionTimer() {
    let e = Motions.ensureTimer();
    if (e.running) {
      e.removeEventListener(TimerEvent.TIMER, Motions._TIMER);
      e.stop();
    }
  }
};
