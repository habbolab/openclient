var RenderBundle;
var initRenderBundle = __esm(() => {
  "use strict";

  RenderBundle = class {
    static {
      __name(this, "RenderBundle");
    }
    constructor(gpuBundle, stateKey, device, label) {
      this.gpuBundle = gpuBundle;
      this.stateKey = stateKey;
      this.device = device;
      this.label = label;
    }
  };
});
