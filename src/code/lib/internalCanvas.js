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
  let a = e.width ?? t.width;
  let s = e.height ?? t.height;
  let o = e.output;
  ensureInternalCanvas(a, s);
  if (!internalContext) throw new TypeError("Failed to get canvas 2D context");
  internalContext.drawImage(t, 0, 0, a, s, 0, 0, a * r, s * r);
  let c = internalContext.getImageData(0, 0, a, s).data;
  let f = 0;
  let l = 0;
  let b = a - 1;
  let _ = s - 1;
  for (; l < s && checkRow(c, a, l);) ++l;
  if (l === s) return Rectangle.EMPTY;
  for (; checkRow(c, a, _);) --_;
  for (; checkColumn(c, a, f, l, _);) ++f;
  for (; checkColumn(c, a, b, l, _);) --b;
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
