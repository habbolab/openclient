var internalCanvas = null;
var internalContext = null;
function ensureInternalCanvas(i, e) {
  if (!internalCanvas) {
    internalCanvas = DOMAdapter.get().createCanvas(256, 128);
    internalContext = internalCanvas.getContext("2d", { willReadFrequently: true });
    internalContext.globalCompositeOperation = "copy";
    internalContext.globalAlpha = 1;
  }
  if (internalCanvas.width < i || internalCanvas.height < e) {
    internalCanvas.width = nextPow2(i);
    internalCanvas.height = nextPow2(e);
  }
}
__name(ensureInternalCanvas, "ensureInternalCanvas");
function checkRow(i, e, t) {
  for (let r = 0, a = 4 * t * e; r < e; ++r, a += 4) if (i[a + 3] !== 0) return false;
  return true;
}
__name(checkRow, "checkRow");
function checkColumn(i, e, t, r, a) {
  let s = 4 * e;
  for (let o = r, d = r * s + 4 * t; o <= a; ++o, d += s) if (i[d + 3] !== 0) return false;
  return true;
}
__name(checkColumn, "checkColumn");
function getCanvasBoundingBox(...i) {
  let e = i[0];
  if (!e.canvas) {
    e = { canvas: i[0], resolution: i[1] };
  }
  let { canvas: t } = e;
  let r = Math.min(e.resolution ?? 1, 1);
  let width = e.width ?? t.width;
  let height = e.height ?? t.height;
  let o = e.output;
  ensureInternalCanvas(width, height);
  if (!internalContext) throw new TypeError("Failed to get canvas 2D context");
  internalContext.drawImage(t, 0, 0, width, height, 0, 0, width * r, height * r);
  let data = internalContext.getImageData(0, 0, width, height).data;
  let f = 0;
  let l = 0;
  let b = width - 1;
  let _ = height - 1;
  for (; l < height && checkRow(data, width, l);) ++l;
  if (l === height) return Rectangle.EMPTY;
  for (; checkRow(data, width, _);) --_;
  for (; checkColumn(data, width, f, l, _);) ++f;
  for (; checkColumn(data, width, b, l, _);) --b;
  ++b;
  ++_;
  internalContext.globalCompositeOperation = "source-over";
  internalContext.strokeRect(f, l, b - f, _ - l);
  internalContext.globalCompositeOperation = "copy";
  o ?? (o = new Rectangle());
  o.set(f / r, l / r, (b - f) / r, (_ - l) / r);
  return o;
}
__name(getCanvasBoundingBox, "getCanvasBoundingBox");
initCanvasTextMetrics();
initFontStringFromTextStyle();
initGetCanvasFillStyle();
