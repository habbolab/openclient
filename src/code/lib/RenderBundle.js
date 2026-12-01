var RenderBundle;
var initRenderBundle = __esm(() => {
  "use strict";

  RenderBundle = class {
    static {
      __name(this, "RenderBundle");
    }
    constructor(e, t, r, a) {
      this.gpuBundle = e;
      this.stateKey = t;
      this.device = r;
      this.label = a;
    }
  };
});
