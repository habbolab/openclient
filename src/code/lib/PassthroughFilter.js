var PassthroughFilter;
var initPassthroughFilter = __esm(() => {
  "use strict";

  initGlProgram();
  initGpuProgram();
  initFilter();
  initDefaultFilterVertex();
  initPassthroughFragment();
  initPassthroughWgsl();
  PassthroughFilter = class extends FilterExport {
    static {
      __name(this, "PassthroughFilter");
    }
    constructor() {
      let gpuProgram = GpuProgram.from({
        vertex: { source: passthroughWgsl, entryPoint: "mainVertex" },
        fragment: { source: passthroughWgsl, entryPoint: "mainFragment" },
        name: "passthrough-filter",
      });
      let glProgram = GlProgramExport.from({
        vertex: defaultFilterVertex,
        fragment: passthroughFragment,
        name: "passthrough-filter",
      });
      super({ gpuProgram, glProgram });
    }
  };
});
