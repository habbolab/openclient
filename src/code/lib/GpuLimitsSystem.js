var GpuLimitsSystem;
var initGpuLimitsSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuLimitsSystem = class {
    static {
      __name(this, "GpuLimitsSystem");
    }
    constructor(renderer) {
      this.supportsOverrideConstants = false;
      this._renderer = renderer;
    }
    contextChange() {
      let device = this._renderer.device.gpu.device;
      this.maxTextures = Math.min(
        device.limits.maxSampledTexturesPerShaderStage,
        device.limits.maxSamplersPerShaderStage,
      );
      this.maxBatchableTextures = this.maxTextures;
      this.minUniformBufferOffsetAlignment = device.limits.minUniformBufferOffsetAlignment;
      this._detectOverrideConstantsSupport(device);
    }
    _detectOverrideConstantsSupport(device) {
      device.pushErrorScope("validation");
      let shaderModule = device.createShaderModule({
        code: `override TEST_VALUE: f32 = 0.0;
@compute @workgroup_size(1) fn main() {}`,
      });
      device.createComputePipeline({
        layout: "auto",
        compute: { module: shaderModule, entryPoint: "main", constants: { TEST_VALUE: 1 } },
      });
      device.popErrorScope().then((validationError) => {
        this.supportsOverrideConstants = !validationError;
      });
    }
    destroy() {}
  };
  GpuLimitsSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "limits" };
});
