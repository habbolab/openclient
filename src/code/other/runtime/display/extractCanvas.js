function extractCanvas(i, e) {
  if (i?.extract == null) return null;
  let t = extractRendererCanvas(i, e);
  return "gpu" in i ? copyAndReleaseCanvas(t) : t;
}
__name(extractCanvas, "extractCanvas");
