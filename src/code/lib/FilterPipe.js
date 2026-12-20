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
    push(filterEffect, container, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({ renderPipeId: "filter", canBundle: false, action: "pushFilter", container, filterEffect });
    }
    pop(filterEffect, container, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({ renderPipeId: "filter", action: "popFilter", canBundle: false });
    }
    execute(instruction) {
      if (instruction.action === "pushFilter") {
        this._renderer.filter.push(instruction);
      } else {
        if (instruction.action === "popFilter") {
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
