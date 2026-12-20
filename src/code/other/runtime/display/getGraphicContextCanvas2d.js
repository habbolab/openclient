function getGraphicContextCanvas2d(canvas) {
  return canvas?.getContext("2d", { willReadFrequently: true }) ?? null;
}
__name(getGraphicContextCanvas2d, "getCanvasContext2d");
