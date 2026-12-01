var GpuUboSystem;
var initGpuUboSystem = __esm(() => {
  "use strict";

  initExtensions();
  initUboSystem();
  initCreateUboElementsWGSL();
  initCreateUboSyncFunctionWGSL();
  GpuUboSystem = class extends UboSystem {
    static {
      __name(this, "GpuUboSystem");
    }
    constructor() {
      super({ createUboElements: createUboElementsWGSL, generateUboSync: createUboSyncFunctionWGSL });
    }
  };
  GpuUboSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "ubo" };
});
