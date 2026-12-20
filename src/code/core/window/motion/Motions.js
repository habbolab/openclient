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
    let timer = getTimer();
    let r = Motions._QUEUED_MOTIONS.pop();
    for (; r;) {
      Motions._RUNNING_MOTIONS.push(r);
      r.start();
      r = Motions._QUEUED_MOTIONS.pop();
    }
    for (r = Motions._REMOVED_MOTIONS.pop(); r;) {
      let index = Motions._RUNNING_MOTIONS.indexOf(r);
      if (index >= 0) {
        Motions._RUNNING_MOTIONS.splice(index, 1);
      }
      if (r.running) {
        r.stop();
      }
      r = Motions._REMOVED_MOTIONS.pop();
    }
    for (let a of [...Motions._RUNNING_MOTIONS])
      if (a.running) {
        a.tick(timer);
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
  static runMotion(motion) {
    if (Motions._RUNNING_MOTIONS.indexOf(motion) === -1 && Motions._QUEUED_MOTIONS.indexOf(motion) === -1) {
      if (Motions._IS_UPDATING) {
        Motions._QUEUED_MOTIONS.push(motion);
      } else {
        Motions._RUNNING_MOTIONS.push(motion);
        motion.start();
      }
      Motions.startMotionTimer();
    }
    return motion;
  }
  static removeMotion(motion) {
    let t = Motions._RUNNING_MOTIONS.indexOf(motion);
    if (t > -1) {
      if (Motions._IS_UPDATING) {
        if (Motions._REMOVED_MOTIONS.indexOf(motion) === -1) {
          Motions._REMOVED_MOTIONS.push(motion);
        }
      } else {
        Motions._RUNNING_MOTIONS.splice(t, 1);
        if (motion.running) {
          motion.stop();
        }
        if (Motions._RUNNING_MOTIONS.length === 0) {
          Motions.stopMotionTimer();
        }
      }
      return;
    }
    t = Motions._QUEUED_MOTIONS.indexOf(motion);
    if (t > -1) {
      Motions._QUEUED_MOTIONS.splice(t, 1);
    }
  }
  static getMotionByTag(e) {
    for (let t of Motions._RUNNING_MOTIONS) if (t.tag === e) return t;
    for (let t of Motions._QUEUED_MOTIONS) if (t.tag === e) return t;
    return null;
  }
  static getMotionByTarget(windowModel) {
    for (let t of Motions._RUNNING_MOTIONS) if (t.target === windowModel) return t;
    for (let t of Motions._QUEUED_MOTIONS) if (t.target === windowModel) return t;
    return null;
  }
  static getMotionByTagAndTarget(e, windowModel) {
    for (let r of Motions._RUNNING_MOTIONS) if (r.tag === e && r.target === windowModel) return r;
    for (let r of Motions._QUEUED_MOTIONS) if (r.tag === e && r.target === windowModel) return r;
    return null;
  }
  static get isRunning() {
    return Motions.ensureTimer().running;
  }
  static get isUpdating() {
    return Motions._IS_UPDATING;
  }
  getNumRunningMotions(windowModel) {
    let t = 0;
    for (let r of Motions._RUNNING_MOTIONS)
      if (r.target === windowModel) {
        t++;
      }
    return t;
  }
  static getFrameDelay() {
    let frameRate = Core.instance?.displayObjectContainer_?.stage?.frameRate ?? 60;
    return 1e3 / (frameRate > 0 ? frameRate : 60);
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
