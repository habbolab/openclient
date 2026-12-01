var rendererDestroyRunner = {
  destroy() {
    applicationRenderer?.canvas.removeEventListener("webglcontextrestored", onRendererContextRestored);
    applicationRenderer = null;
    rendererContextRestoreCount++;
  },
};
function setApplicationRenderer(i) {
  if (applicationRenderer !== i) {
    if (applicationRenderer) {
      applicationRenderer.runners.destroy.remove(rendererDestroyRunner);
      rendererDestroyRunner.destroy();
    }
    applicationRenderer = i;
    if ("canvasContext" in i) {
      Object.assign(i.canvasContext.blendModes, { invert: "difference" });
    }
    i.canvas.addEventListener("webglcontextrestored", onRendererContextRestored);
    i.runners.destroy.add(rendererDestroyRunner);
  }
}
__name(setApplicationRenderer, "setApplicationRenderer");
