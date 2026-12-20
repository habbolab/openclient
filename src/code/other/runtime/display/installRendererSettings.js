function installRendererSettings(i, preference, t = () => location.reload()) {
  let renderer = i.renderer;
  let a = "gl" in renderer ? "webgl" : "gpu" in renderer ? "webgpu" : "canvas";
  let s = readRendererName(renderer);
  i.canvas.addEventListener("webglcontextrestored", () => {
    s = readRendererName(renderer);
  });
  RendererSettings.install({
    preference,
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
