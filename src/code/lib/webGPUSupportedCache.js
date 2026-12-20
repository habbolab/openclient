var webGPUSupportedCache;
async function isWebGPUSupported(options = {}) {
  webGPUSupportedCache !== void 0 ||
    (webGPUSupportedCache = await (async () => {
      let gpu = DOMAdapter.get().getNavigator().gpu;
      if (!gpu) return false;
      try {
        await (await gpu.requestAdapter(options)).requestDevice();
        return true;
      } catch {
        return false;
      }
    })());
  return webGPUSupportedCache;
}
__name(isWebGPUSupported, "isWebGPUSupported");
initAbstractRenderer();
