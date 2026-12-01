var webGPUSupportedCache;
async function isWebGPUSupported(i = {}) {
  webGPUSupportedCache !== void 0 ||
    (webGPUSupportedCache = await (async () => {
      let e = DOMAdapter.get().getNavigator().gpu;
      if (!e) return false;
      try {
        await (await e.requestAdapter(i)).requestDevice();
        return true;
      } catch {
        return false;
      }
    })());
  return webGPUSupportedCache;
}
__name(isWebGPUSupported, "isWebGPUSupported");
initAbstractRenderer();
