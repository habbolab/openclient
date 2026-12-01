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
    repeat(e, t, r = true) {
      let a = schedulerUid++;
      let s = 0;
      if (r) {
        this._offset += 1e3;
        s = this._offset;
      }
      this._tasks.push({
        func: e,
        duration: t,
        start: performance.now(),
        offset: s,
        last: performance.now(),
        repeat: true,
        id: a,
      });
      return a;
    }
    cancel(e) {
      for (let t = 0; t < this._tasks.length; t++)
        if (this._tasks[t].id === e) {
          this._tasks.splice(t, 1);
          return;
        }
    }
    _update() {
      let e = performance.now();
      for (let t = 0; t < this._tasks.length; t++) {
        let r = this._tasks[t];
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
