var GpuLimitsSystem;
var initGpuLimitsSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuLimitsSystem = class {
    static {
      __name(this, "GpuLimitsSystem");
    }
    constructor(e) {
      this.supportsOverrideConstants = false;
      this._renderer = e;
    }
    contextChange() {
      let e = this._renderer.device.gpu.device;
      this.maxTextures = Math.min(e.limits.maxSampledTexturesPerShaderStage, e.limits.maxSamplersPerShaderStage);
      this.maxBatchableTextures = this.maxTextures;
      this._detectOverrideConstantsSupport(e);
    }
    _detectOverrideConstantsSupport(e) {
      e.pushErrorScope("validation");
      let t = e.createShaderModule({
        code: `override TEST_VALUE: f32 = 0.0;
@compute @workgroup_size(1) fn main() {}`,
      });
      e.createComputePipeline({
        layout: "auto",
        compute: { module: t, entryPoint: "main", constants: { TEST_VALUE: 1 } },
      });
      e.popErrorScope().then((r) => {
        this.supportsOverrideConstants = !r;
      });
    }
    destroy() {}
  };
  GpuLimitsSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "limits" };
});
