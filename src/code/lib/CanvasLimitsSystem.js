var CanvasLimitsSystem;
var initCanvasLimitsSystem = __esm(() => {
  "use strict";

  initExtensions();
  CanvasLimitsSystem = class {
    static {
      __name(this, "CanvasLimitsSystem");
    }
    constructor() {
      this.maxTextures = 16;
      this.maxBatchableTextures = 16;
      this.maxUniformBindings = 0;
      this.minUniformBufferOffsetAlignment = 0;
    }
    init() {}
  };
  CanvasLimitsSystem.extension = { type: [ExtensionType.CanvasSystem], name: "limits" };
});
