var Motions = class Motions {
  static {
    __name(this, "Motions");
  }
  static _QUEUED_MOTIONS = [];
  static _RUNNING_MOTIONS = [];
  static _REMOVED_MOTIONS = [];
  static _timer = null;
  static _IS_UPDATING = false;
  static _TIMER = __name((...args) => {
    Motions._IS_UPDATING = true;
    let timer = getTimer();
    let motion = Motions._QUEUED_MOTIONS.pop();
    for (; motion;) {
      Motions._RUNNING_MOTIONS.push(motion);
      motion.start();
      motion = Motions._QUEUED_MOTIONS.pop();
    }
    for (motion = Motions._REMOVED_MOTIONS.pop(); motion;) {
      let index = Motions._RUNNING_MOTIONS.indexOf(motion);
      if (index >= 0) {
        Motions._RUNNING_MOTIONS.splice(index, 1);
      }
      if (motion.running) {
        motion.stop();
      }
      motion = Motions._REMOVED_MOTIONS.pop();
    }
    for (let runningMotion of [...Motions._RUNNING_MOTIONS])
      if (runningMotion.running) {
        runningMotion.tick(timer);
        if (runningMotion.complete) {
          Motions.removeMotion(runningMotion);
        }
      } else {
        Motions.removeMotion(runningMotion);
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
    let index = Motions._RUNNING_MOTIONS.indexOf(motion);
    if (index > -1) {
      if (Motions._IS_UPDATING) {
        if (Motions._REMOVED_MOTIONS.indexOf(motion) === -1) {
          Motions._REMOVED_MOTIONS.push(motion);
        }
      } else {
        Motions._RUNNING_MOTIONS.splice(index, 1);
        if (motion.running) {
          motion.stop();
        }
        if (Motions._RUNNING_MOTIONS.length === 0) {
          Motions.stopMotionTimer();
        }
      }
      return;
    }
    index = Motions._QUEUED_MOTIONS.indexOf(motion);
    if (index > -1) {
      Motions._QUEUED_MOTIONS.splice(index, 1);
    }
  }
  static getMotionByTag(tag) {
    for (let runningMotion of Motions._RUNNING_MOTIONS) if (runningMotion.tag === tag) return runningMotion;
    for (let queuedMotion of Motions._QUEUED_MOTIONS) if (queuedMotion.tag === tag) return queuedMotion;
    return null;
  }
  static getMotionByTarget(windowModel) {
    for (let runningMotion of Motions._RUNNING_MOTIONS) if (runningMotion.target === windowModel) return runningMotion;
    for (let queuedMotion of Motions._QUEUED_MOTIONS) if (queuedMotion.target === windowModel) return queuedMotion;
    return null;
  }
  static getMotionByTagAndTarget(tag, windowModel) {
    for (let runningMotion of Motions._RUNNING_MOTIONS)
      if (runningMotion.tag === tag && runningMotion.target === windowModel) return runningMotion;
    for (let queuedMotion of Motions._QUEUED_MOTIONS)
      if (queuedMotion.tag === tag && queuedMotion.target === windowModel) return queuedMotion;
    return null;
  }
  static get isRunning() {
    return Motions.ensureTimer().running;
  }
  static get isUpdating() {
    return Motions._IS_UPDATING;
  }
  getNumRunningMotions(windowModel) {
    let count = 0;
    for (let motion of Motions._RUNNING_MOTIONS)
      if (motion.target === windowModel) {
        count++;
      }
    return count;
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
    let timer = Motions.ensureTimer();
    timer.delay = Motions.getFrameDelay();
    if (!timer.running) {
      timer.addEventListener(TimerEvent.TIMER, Motions._TIMER);
      timer.start();
    }
  }
  static stopMotionTimer() {
    let timer = Motions.ensureTimer();
    if (timer.running) {
      timer.removeEventListener(TimerEvent.TIMER, Motions._TIMER);
      timer.stop();
    }
  }
};
