var GlProgramData;
var initGlProgramData = __esm(() => {
  "use strict";

  GlProgramData = class {
    static {
      __name(this, "GlProgramData");
    }
    constructor(e, t) {
      this.program = e;
      this.uniformData = t;
      this.uniformGroups = {};
      this.uniformDirtyGroups = {};
      this.uniformBlockBindings = {};
    }
    destroy() {
      this.uniformData = null;
      this.uniformGroups = null;
      this.uniformDirtyGroups = null;
      this.uniformBlockBindings = null;
      this.program = null;
    }
  };
});
