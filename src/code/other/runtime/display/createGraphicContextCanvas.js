function createGraphicContextCanvas(width, height) {
  let canvasWidth = Math.max(1, Math.ceil(width));
  let canvasHeight = Math.max(1, Math.ceil(height));
  if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(canvasWidth, canvasHeight);
  if (typeof document < "u") {
    let element = document.createElement("canvas");
    element.width = canvasWidth;
    element.height = canvasHeight;
    return element;
  }
  return null;
}
__name(createGraphicContextCanvas, "createCanvasSurface");
