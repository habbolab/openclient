var schedulerUid;
var SchedulerSystem;
var initSchedulerSystem = __esm(() => {
  "use strict";

  initExtensions();
  initTicker();
  schedulerUid = 1;
  SchedulerSystem = class {
    static {
      __name(this, "SchedulerSystem");
    }
    constructor() {
      this._tasks = [];
      this._offset = 0;
    }
    init() {
      TickerExport.system.add(this._update, this);
    }
    repeat(func, duration, r = true) {
      let a = schedulerUid++;
      let s = 0;
      if (r) {
        this._offset += 1e3;
        s = this._offset;
      }
      this._tasks.push({
        func,
        duration,
        start: performance.now(),
        offset: s,
        last: performance.now(),
        repeat: true,
        id: a,
      });
      return a;
    }
    cancel(e) {
      for (let i = 0; i < this._tasks.length; i++)
        if (this._tasks[i].id === e) {
          this._tasks.splice(i, 1);
          return;
        }
    }
    _update() {
      let e = performance.now();
      for (let i = 0; i < this._tasks.length; i++) {
        let r = this._tasks[i];
        if (e - r.offset - r.last >= r.duration) {
          let a = e - r.start;
          r.func(a);
          r.last = e;
        }
      }
    }
    destroy() {
      TickerExport.system.remove(this._update, this);
      this._tasks.length = 0;
    }
  };
  SchedulerSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "scheduler",
    priority: 0,
  };
});
