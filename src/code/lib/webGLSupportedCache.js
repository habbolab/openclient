var webGLSupportedCache;
function isWebGLSupported(i) {
  webGLSupportedCache !== void 0 ||
    (webGLSupportedCache = (() => {
      let e = {
        stencil: true,
        failIfMajorPerformanceCaveat: i ?? AbstractRendererExport.defaultOptions.failIfMajorPerformanceCaveat,
      };
      try {
        if (!DOMAdapter.get().getWebGLRenderingContext()) return false;
        let r = DOMAdapter.get().createCanvas().getContext("webgl", e);
        let a = !!r?.getContextAttributes()?.stencil;
        if (r) {
          let s = r.getExtension("WEBGL_lose_context");
          if (s) {
            s.loseContext();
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
