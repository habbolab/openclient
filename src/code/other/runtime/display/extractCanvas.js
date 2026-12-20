function extractCanvas(renderer, options) {
  if (renderer?.extract == null) return null;
  let canvas = extractRendererCanvas(renderer, options);
  return "gpu" in renderer ? copyAndReleaseCanvas(canvas) : canvas;
}
__name(extractCanvas, "extractCanvas");
