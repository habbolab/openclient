function createGraphicContextCanvas(i, e) {
  let t = Math.max(1, Math.ceil(i));
  let r = Math.max(1, Math.ceil(e));
  if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(t, r);
  if (typeof document < "u") {
    let a = document.createElement("canvas");
    a.width = t;
    a.height = r;
    return a;
  }
  return null;
}
__name(createGraphicContextCanvas, "createCanvasSurface");
