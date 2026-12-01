var renderPriority = ["webgl", "webgpu", "canvas"];
async function autoDetectRenderer(i) {
  let e = [];
  if (i.preference) {
    if (Array.isArray(i.preference)) {
      e = i.preference.slice();
    } else {
      e.push(i.preference);
      renderPriority.forEach((s) => {
        if (s !== i.preference) {
          e.push(s);
        }
      });
    }
  } else {
    e = renderPriority.slice();
  }
  let t;
  let r = {};
  for (let s = 0; s < e.length; s++) {
    let o = e[s];
    if (o === "webgpu" && (await isWebGPUSupported())) {
      let { WebGPURenderer: d } = await Promise.resolve().then(() => {
        initWebGPURenderer();
        return WebGPURendererModule;
      });
      t = d;
      r = { ...i, ...i.webgpu };
      break;
    } else if (
      o === "webgl" &&
      isWebGLSupported(
        i.failIfMajorPerformanceCaveat ?? AbstractRendererExport.defaultOptions.failIfMajorPerformanceCaveat,
      )
    ) {
      let { WebGLRenderer: d } = await Promise.resolve().then(() => {
        initWebGLRenderer();
        return webGLRendererModule;
      });
      t = d;
      r = { ...i, ...i.webgl };
      break;
    } else if (o === "canvas") {
      let { CanvasRenderer: d } = await Promise.resolve().then(() => {
        initCanvasRenderer();
        return canvasRendererModule;
      });
      t = d;
      r = { ...i, ...i.canvasOptions };
      break;
    }
  }
  delete r.webgpu;
  delete r.webgl;
  delete r.canvasOptions;
  if (!t) throw new Error("No available renderer for the current environment");
  let a = new t();
  await a.init(r);
  return a;
}
__name(autoDetectRenderer, "autoDetectRenderer");
initContainer();
initApplicationInitHook();
initDeprecation();
initExtensions();
initExtensions();
