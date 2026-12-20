var GpuStateSystem;
var initGpuStateSystem = __esm(() => {
  "use strict";

  initExtensions();
  initState();
  initGpuBlendModesToPixi();
  GpuStateSystem = class {
    static {
      __name(this, "GpuStateSystem");
    }
    constructor() {
      this.defaultState = new StateExport();
      this.defaultState.blend = true;
    }
    contextChange(gpu) {
      this.gpu = gpu;
    }
    getColorTargets(state, count, format) {
      let blendState = state.blend ? GpuBlendModesToPixi[state.blendMode] || GpuBlendModesToPixi.normal : void 0;
      let colorTargets = [];
      for (let i = 0; i < count; i++) colorTargets[i] = { format, writeMask: 0, blend: blendState };
      return colorTargets;
    }
    destroy() {
      this.gpu = null;
    }
  };
  GpuStateSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "state" };
});
