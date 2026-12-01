var GlBuffer;
var initGlBuffer = __esm(() => {
  "use strict";

  GlBuffer = class {
    static {
      __name(this, "GlBuffer");
    }
    constructor(e, t) {
      this._lastBindBaseLocation = -1;
      this._lastBindCallId = -1;
      this.buffer = e || null;
      this.updateID = -1;
      this.byteLength = -1;
      this.type = t;
    }
    destroy() {
      this.buffer = null;
      this.updateID = -1;
      this.byteLength = -1;
      this.type = -1;
      this._lastBindBaseLocation = -1;
      this._lastBindCallId = -1;
    }
  };
});
