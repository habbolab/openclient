function installRendererSettings(i, e, t = () => location.reload()) {
  let r = i.renderer;
  let a = "gl" in r ? "webgl" : "gpu" in r ? "webgpu" : "canvas";
  let s = readRendererName(r);
  i.canvas.addEventListener("webglcontextrestored", () => {
    s = readRendererName(r);
  });
  RendererSettings.install({
    preference: e,
    backend: a,
    get rendererName() {
      return s;
    },
    get renderFps() {
      return i.ticker.started ? i.ticker.FPS : 0;
    },
    saveRendererPreference(o) {
      try {
        localStorage.setItem(rendererPreferenceKey, o);
      } catch {
        return false;
      }
      t();
      return true;
    },
  });
}
__name(installRendererSettings, "installRendererSettings");
