var rendererDestroyRunner = {
  destroy() {
    applicationRenderer?.canvas.removeEventListener("webglcontextrestored", onRendererContextRestored);
    applicationRenderer = null;
    rendererContextRestoreCount++;
  },
};
function setApplicationRenderer(renderer) {
  if (applicationRenderer !== renderer) {
    if (applicationRenderer) {
      applicationRenderer.runners.destroy.remove(rendererDestroyRunner);
      rendererDestroyRunner.destroy();
    }
    applicationRenderer = renderer;
    if ("canvasContext" in renderer) {
      Object.assign(renderer.canvasContext.blendModes, { invert: "difference" });
    }
    renderer.canvas.addEventListener("webglcontextrestored", onRendererContextRestored);
    renderer.runners.destroy.add(rendererDestroyRunner);
  }
}
__name(setApplicationRenderer, "setApplicationRenderer");
