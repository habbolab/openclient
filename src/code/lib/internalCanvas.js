var internalCanvas = null;
var internalContext = null;
function ensureInternalCanvas(width, height) {
  if (!internalCanvas) {
    internalCanvas = DOMAdapter.get().createCanvas(256, 128);
    internalContext = internalCanvas.getContext("2d", { willReadFrequently: true });
    internalContext.globalCompositeOperation = "copy";
    internalContext.globalAlpha = 1;
  }
  if (internalCanvas.width < width || internalCanvas.height < height) {
    internalCanvas.width = nextPow2(width);
    internalCanvas.height = nextPow2(height);
  }
}
__name(ensureInternalCanvas, "ensureInternalCanvas");
function checkRow(data, width, row) {
  for (let column = 0, offset = 4 * row * width; column < width; ++column, offset += 4)
    if (data[offset + 3] !== 0) return false;
  return true;
}
__name(checkRow, "checkRow");
function checkColumn(data, width, column, top, bottom) {
  let rowStride = 4 * width;
  for (let row = top, offset = top * rowStride + 4 * column; row <= bottom; ++row, offset += rowStride)
    if (data[offset + 3] !== 0) return false;
  return true;
}
__name(checkColumn, "checkColumn");
function getCanvasBoundingBox(...args) {
  let options = args[0];
  if (!options.canvas) {
    options = { canvas: args[0], resolution: args[1] };
  }
  let { canvas } = options;
  let resolution = Math.min(options.resolution ?? 1, 1);
  let width = options.width ?? canvas.width;
  let height = options.height ?? canvas.height;
  let output = options.output;
  ensureInternalCanvas(width, height);
  if (!internalContext) throw new TypeError("Failed to get canvas 2D context");
  internalContext.drawImage(canvas, 0, 0, width, height, 0, 0, width * resolution, height * resolution);
  let data = internalContext.getImageData(0, 0, width, height).data;
  let left = 0;
  let top = 0;
  let right = width - 1;
  let bottom = height - 1;
  for (; top < height && checkRow(data, width, top);) ++top;
  if (top === height) return Rectangle.EMPTY;
  for (; checkRow(data, width, bottom);) --bottom;
  for (; checkColumn(data, width, left, top, bottom);) ++left;
  for (; checkColumn(data, width, right, top, bottom);) --right;
  ++right;
  ++bottom;
  internalContext.globalCompositeOperation = "source-over";
  internalContext.strokeRect(left, top, right - left, bottom - top);
  internalContext.globalCompositeOperation = "copy";
  output ?? (output = new Rectangle());
  output.set(left / resolution, top / resolution, (right - left) / resolution, (bottom - top) / resolution);
  return output;
}
__name(getCanvasBoundingBox, "getCanvasBoundingBox");
initCanvasTextMetrics();
initFontStringFromTextStyle();
initGetCanvasFillStyle();
