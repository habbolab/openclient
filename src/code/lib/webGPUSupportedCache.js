var webGPUSupportedCache;
async function isWebGPUSupported(i = {}) {
  webGPUSupportedCache !== void 0 ||
    (webGPUSupportedCache = await (async () => {
      let gpu = DOMAdapter.get().getNavigator().gpu;
      if (!gpu) return false;
      try {
        await (await gpu.requestAdapter(i)).requestDevice();
        return true;
      } catch {
        return false;
      }
    })());
  return webGPUSupportedCache;
}
__name(isWebGPUSupported, "isWebGPUSupported");
initAbstractRenderer();
