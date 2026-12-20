var webGLSupportedCache;
function isWebGLSupported(failIfMajorPerformanceCaveat) {
  webGLSupportedCache !== void 0 ||
    (webGLSupportedCache = (() => {
      let contextAttributes = {
        stencil: true,
        failIfMajorPerformanceCaveat:
          failIfMajorPerformanceCaveat ?? AbstractRendererExport.defaultOptions.failIfMajorPerformanceCaveat,
      };
      try {
        if (!DOMAdapter.get().getWebGLRenderingContext()) return false;
        let context = DOMAdapter.get().createCanvas().getContext("webgl", contextAttributes);
        let hasStencil = !!context?.getContextAttributes()?.stencil;
        if (context) {
          let extension = context.getExtension("WEBGL_lose_context");
          if (extension) {
            extension.loseContext();
          }
        }
        context = null;
        return hasStencil;
      } catch {
        return false;
      }
    })());
  return webGLSupportedCache;
}
__name(isWebGLSupported, "isWebGLSupported");
initDOMAdapter();
