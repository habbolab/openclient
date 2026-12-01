var FilterPipe;
var initFilterPipe = __esm(() => {
  "use strict";

  initExtensions();
  FilterPipe = class {
    static {
      __name(this, "FilterPipe");
    }
    constructor(e) {
      this._renderer = e;
    }
    push(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({ renderPipeId: "filter", canBundle: false, action: "pushFilter", container: t, filterEffect: e });
    }
    pop(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({ renderPipeId: "filter", action: "popFilter", canBundle: false });
    }
    execute(e) {
      if (e.action === "pushFilter") {
        this._renderer.filter.push(e);
      } else {
        if (e.action === "popFilter") {
          this._renderer.filter.pop();
        }
      }
    }
    destroy() {
      this._renderer = null;
    }
  };
  FilterPipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "filter",
  };
});
