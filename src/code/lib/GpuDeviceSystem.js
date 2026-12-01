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
    constructor(e) {
      this._renderer = e;
    }
    async init(e) {
      return this._initPromise
        ? this._initPromise
        : ((this._options = e),
          (this._initPromise = (e.gpu ? Promise.resolve(e.gpu) : this._createDeviceAndAdaptor(e)).then((t) =>
            this._setGpu(t),
          )),
          this._initPromise);
    }
    _setGpu(e) {
      this.gpu = e;
      this.extensions = {
        transientAttachment: typeof GPUTextureUsage.TRANSIENT_ATTACHMENT == "number",
        tileBased: tileBasedGpuVendors.has(e.adapter?.info?.vendor),
      };
      if (!this._options.gpu) {
        e.device.lost
          .then(() => this._restoreDevice())
          .catch((t) => warn("WebGPU device was lost and could not be restored", t));
      }
      this._renderer.runners.contextChange.emit(this.gpu);
    }
    async _restoreDevice() {
      if (!this._renderer) return;
      let e = await this._createDeviceAndAdaptor(this._options);
      if (!this._renderer) {
        e.device.destroy();
        return;
      }
      this._setGpu(e);
    }
    contextChange(e) {
      this._renderer.gpu = e;
    }
    async _createDeviceAndAdaptor(e) {
      let t = await DOMAdapter.get()
        .getNavigator()
        .gpu.requestAdapter({ powerPreference: e.powerPreference, forceFallbackAdapter: e.forceFallbackAdapter });
      if (!t) throw new Error("WebGPU not supported. No GPU adapter was returned by navigator.gpu.requestAdapter().");
      let r = [
        "texture-compression-bc",
        "texture-compression-astc",
        "texture-compression-etc2",
        "indirect-first-instance",
        "bgra8unorm-storage",
        "texture-formats-tier1",
      ].filter((s) => t.features.has(s));
      let a = await t.requestDevice({
        requiredFeatures: r,
        requiredLimits: {
          maxSampledTexturesPerShaderStage: t.limits.maxSampledTexturesPerShaderStage,
          maxSamplersPerShaderStage: t.limits.maxSamplersPerShaderStage,
        },
      });
      return { adapter: t, device: a };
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
