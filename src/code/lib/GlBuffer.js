var GlBuffer;
var initGlBuffer = __esm(() => {
  "use strict";

  GlBuffer = class {
    static {
      __name(this, "GlBuffer");
    }
    constructor(buffer, type) {
      this.buffer = buffer || null;
      this.updateID = -1;
      this.byteLength = -1;
      this.type = type;
    }
    destroy() {
      this.buffer = null;
      this.updateID = -1;
      this.byteLength = -1;
      this.type = -1;
    }
  };
});
