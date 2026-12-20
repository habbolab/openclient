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
    contextChange(gpu) {
      this._gpu = gpu;
      this._gpuProgramData = Object.create(null);
    }
    getProgramData(program) {
      return this._gpuProgramData[program._layoutKey] || this._createGPUProgramData(program);
    }
    _createGPUProgramData(program) {
      let device = this._gpu.device;
      let bindGroupLayouts = program.gpuLayout.map((entries) => device.createBindGroupLayout({ entries }));
      let layoutDescriptor = { bindGroupLayouts };
      this._gpuProgramData[program._layoutKey] = {
        bindGroups: bindGroupLayouts,
        pipeline: device.createPipelineLayout(layoutDescriptor),
      };
      return this._gpuProgramData[program._layoutKey];
    }
    destroy() {
      this._gpu = null;
      this._gpuProgramData = null;
    }
  };
  GpuShaderSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "shader" };
});
