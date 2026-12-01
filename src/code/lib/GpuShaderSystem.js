var GpuShaderSystem;
var initGpuShaderSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuShaderSystem = class {
    static {
      __name(this, "GpuShaderSystem");
    }
    constructor() {
      this._gpuProgramData = Object.create(null);
    }
    contextChange(e) {
      this._gpu = e;
      this._gpuProgramData = Object.create(null);
    }
    getProgramData(e) {
      return this._gpuProgramData[e._layoutKey] || this._createGPUProgramData(e);
    }
    _createGPUProgramData(e) {
      let t = this._gpu.device;
      let r = e.gpuLayout.map((s) => t.createBindGroupLayout({ entries: s }));
      let a = { bindGroupLayouts: r };
      this._gpuProgramData[e._layoutKey] = { bindGroups: r, pipeline: t.createPipelineLayout(a) };
      return this._gpuProgramData[e._layoutKey];
    }
    destroy() {
      this._gpu = null;
      this._gpuProgramData = null;
    }
  };
  GpuShaderSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "shader" };
});
