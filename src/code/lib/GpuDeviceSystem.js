var tileBasedGpuVendors;
var GpuDeviceSystem;
var initGpuDeviceSystem = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initWarn();
  tileBasedGpuVendors = new Set(["apple", "arm", "qualcomm", "img-tec"]);
  GpuDeviceSystem = class {
    static {
      __name(this, "GpuDeviceSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    async init(options) {
      return this._initPromise
        ? this._initPromise
        : ((this._options = options),
          (this._initPromise = (
            options.gpu ? Promise.resolve(options.gpu) : this._createDeviceAndAdaptor(options)
          ).then((t) => this._setGpu(t))),
          this._initPromise);
    }
    _setGpu(gpu) {
      this.gpu = gpu;
      this.extensions = {
        transientAttachment: typeof GPUTextureUsage.TRANSIENT_ATTACHMENT == "number",
        tileBased: tileBasedGpuVendors.has(gpu.adapter?.info?.vendor),
      };
      if (!this._options.gpu) {
        gpu.device.lost
          .then(() => this._restoreDevice())
          .catch((t) => warn("WebGPU device was lost and could not be restored", t));
      }
      this._renderer.runners.contextChange.emit(this.gpu);
    }
    async _restoreDevice() {
      if (!this._renderer) return;
      let gpu = await this._createDeviceAndAdaptor(this._options);
      if (!this._renderer) {
        gpu.device.destroy();
        return;
      }
      this._setGpu(gpu);
    }
    contextChange(gpu) {
      this._renderer.gpu = gpu;
    }
    async _createDeviceAndAdaptor(options) {
      let adapter = await DOMAdapter.get()
        .getNavigator()
        .gpu.requestAdapter({
          powerPreference: options.powerPreference,
          forceFallbackAdapter: options.forceFallbackAdapter,
        });
      if (!adapter)
        throw new Error("WebGPU not supported. No GPU adapter was returned by navigator.gpu.requestAdapter().");
      let requiredFeatures = [
        "texture-compression-bc",
        "texture-compression-astc",
        "texture-compression-etc2",
        "indirect-first-instance",
        "bgra8unorm-storage",
        "texture-formats-tier1",
      ].filter((s) => adapter.features.has(s));
      let device = await adapter.requestDevice({
        requiredFeatures,
        requiredLimits: {
          maxSampledTexturesPerShaderStage: adapter.limits.maxSampledTexturesPerShaderStage,
          maxSamplersPerShaderStage: adapter.limits.maxSamplersPerShaderStage,
        },
      });
      return { adapter, device };
    }
    destroy() {
      if (!this._options?.gpu) {
        this.gpu?.device.destroy();
      }
      this.gpu = null;
      this.extensions = null;
      this._renderer = null;
    }
  };
  GpuDeviceSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "device" };
  GpuDeviceSystem.defaultOptions = { powerPreference: void 0, forceFallbackAdapter: false };
});
