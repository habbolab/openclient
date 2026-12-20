function installRendererSettings(app, preference, reloadPage = () => location.reload()) {
  let renderer = app.renderer;
  let backend = "gl" in renderer ? "webgl" : "gpu" in renderer ? "webgpu" : "canvas";
  let rendererName = readRendererName(renderer);
  app.canvas.addEventListener("webglcontextrestored", () => {
    rendererName = readRendererName(renderer);
  });
  RendererSettings.install({
    preference,
    backend,
    get rendererName() {
      return rendererName;
    },
    get renderFps() {
      return app.ticker.started ? app.ticker.FPS : 0;
    },
    saveRendererPreference(o) {
      try {
        localStorage.setItem(rendererPreferenceKey, o);
      } catch {
        return false;
      }
      reloadPage();
      return true;
    },
  });
}
__name(installRendererSettings, "installRendererSettings");
