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
    contextChange(e) {
      this.gpu = e;
    }
    getColorTargets(e, t, r) {
      let a = e.blend ? GpuBlendModesToPixi[e.blendMode] || GpuBlendModesToPixi.normal : void 0;
      let s = [];
      for (let o = 0; o < t; o++) s[o] = { format: r, writeMask: 0, blend: a };
      return s;
    }
    destroy() {
      this.gpu = null;
    }
  };
  GpuStateSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "state" };
});
