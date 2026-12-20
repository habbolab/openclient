var renderPriority = ["webgl", "webgpu", "canvas"];
async function autoDetectRenderer(options) {
  let preferences = [];
  if (options.preference) {
    if (Array.isArray(options.preference)) {
      preferences = options.preference.slice();
    } else {
      preferences.push(options.preference);
      renderPriority.forEach((rendererName) => {
        if (rendererName !== options.preference) {
          preferences.push(rendererName);
        }
      });
    }
  } else {
    preferences = renderPriority.slice();
  }
  let RendererClass;
  let rendererOptions = {};
  for (let index = 0; index < preferences.length; index++) {
    let rendererName = preferences[index];
    if (rendererName === "webgpu" && (await isWebGPUSupported())) {
      let { WebGPURenderer: webGPURenderer } = await Promise.resolve().then(() => {
        initWebGPURenderer();
        return WebGPURendererModule;
      });
      RendererClass = webGPURenderer;
      rendererOptions = { ...options, ...options.webgpu };
      break;
    } else if (
      rendererName === "webgl" &&
      isWebGLSupported(
        options.failIfMajorPerformanceCaveat ?? AbstractRendererExport.defaultOptions.failIfMajorPerformanceCaveat,
      )
    ) {
      let { WebGLRenderer: webGLRenderer } = await Promise.resolve().then(() => {
        initWebGLRenderer();
        return webGLRendererModule;
      });
      RendererClass = webGLRenderer;
      rendererOptions = { ...options, ...options.webgl };
      break;
    } else if (rendererName === "canvas") {
      let { CanvasRenderer: canvasRenderer } = await Promise.resolve().then(() => {
        initCanvasRenderer();
        return canvasRendererModule;
      });
      RendererClass = canvasRenderer;
      rendererOptions = { ...options, ...options.canvasOptions };
      break;
    }
  }
  delete rendererOptions.webgpu;
  delete rendererOptions.webgl;
  delete rendererOptions.canvasOptions;
  if (!RendererClass) throw new Error("No available renderer for the current environment");
  let renderer = new RendererClass();
  await renderer.init(rendererOptions);
  return renderer;
}
__name(autoDetectRenderer, "autoDetectRenderer");
initContainer();
initApplicationInitHook();
initDeprecation();
initExtensions();
initExtensions();
