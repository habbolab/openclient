function createGraphicContextCanvas(i, e) {
  let t = Math.max(1, Math.ceil(i));
  let r = Math.max(1, Math.ceil(e));
  if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(t, r);
  if (typeof document < "u") {
    let element = document.createElement("canvas");
    element.width = t;
    element.height = r;
    return element;
  }
  return null;
}
__name(createGraphicContextCanvas, "createCanvasSurface");
