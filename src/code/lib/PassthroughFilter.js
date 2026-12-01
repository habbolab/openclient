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
      let e = GpuProgram.from({
        vertex: { source: passthroughWgsl, entryPoint: "mainVertex" },
        fragment: { source: passthroughWgsl, entryPoint: "mainFragment" },
        name: "passthrough-filter",
      });
      let t = GlProgramExport.from({
        vertex: defaultFilterVertex,
        fragment: passthroughFragment,
        name: "passthrough-filter",
      });
      super({ gpuProgram: e, glProgram: t });
    }
  };
});
