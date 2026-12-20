var FilterPipe;
var initFilterPipe = __esm(() => {
  "use strict";

  initExtensions();
  FilterPipe = class {
    static {
      __name(this, "FilterPipe");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    push(filterEffect, container, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({ renderPipeId: "filter", canBundle: false, action: "pushFilter", container, filterEffect });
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
