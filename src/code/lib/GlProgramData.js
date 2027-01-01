var GlProgramData;
var initGlProgramData = __esm(() => {
  "use strict";

  GlProgramData = class {
    static {
      __name(this, "GlProgramData");
    }
    constructor(program, uniformData) {
      this.program = program;
      this.uniformData = uniformData;
      this.uniformGroups = {};
      this.uniformDirtyGroups = {};
    }
    destroy() {
      this.uniformData = null;
      this.uniformGroups = null;
      this.uniformDirtyGroups = null;
      this.program = null;
    }
  };
});
