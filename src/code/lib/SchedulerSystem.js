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
    repeat(func, duration, useOffset = true) {
      let id = schedulerUid++;
      let offset = 0;
      if (useOffset) {
        this._offset += 1e3;
        offset = this._offset;
      }
      this._tasks.push({ func, duration, start: performance.now(), offset, last: performance.now(), repeat: true, id });
      return id;
    }
    cancel(id) {
      for (let i = 0; i < this._tasks.length; i++)
        if (this._tasks[i].id === id) {
          this._tasks.splice(i, 1);
          return;
        }
    }
    _update() {
      let now = performance.now();
      for (let i = 0; i < this._tasks.length; i++) {
        let task = this._tasks[i];
        if (now - task.offset - task.last >= task.duration) {
          let elapsed = now - task.start;
          task.func(elapsed);
          task.last = now;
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
