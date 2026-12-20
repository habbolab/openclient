var webGLSupportedCache;
function isWebGLSupported(failIfMajorPerformanceCaveat) {
  webGLSupportedCache !== void 0 ||
    (webGLSupportedCache = (() => {
      let e = {
        stencil: true,
        failIfMajorPerformanceCaveat:
          failIfMajorPerformanceCaveat ?? AbstractRendererExport.defaultOptions.failIfMajorPerformanceCaveat,
      };
      try {
        if (!DOMAdapter.get().getWebGLRenderingContext()) return false;
        let r = DOMAdapter.get().createCanvas().getContext("webgl", e);
        let a = !!r?.getContextAttributes()?.stencil;
        if (r) {
          let extension = r.getExtension("WEBGL_lose_context");
          if (extension) {
            extension.loseContext();
          }
        }
        r = null;
        return a;
      } catch {
        return false;
      }
    })());
  return webGLSupportedCache;
}
__name(isWebGLSupported, "isWebGLSupported");
initDOMAdapter();
