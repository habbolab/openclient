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
    getColorTargets(e, t, format) {
      let a = e.blend ? GpuBlendModesToPixi[e.blendMode] || GpuBlendModesToPixi.normal : void 0;
      let s = [];
      for (let i = 0; i < t; i++) s[i] = { format, writeMask: 0, blend: a };
      return s;
    }
    destroy() {
      this.gpu = null;
    }
  };
  GpuStateSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "state" };
});
