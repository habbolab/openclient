function getCanvasContext2d(canvas) {
  return canvas?.getContext("2d", { willReadFrequently: true }) ?? null;
}
__name(getCanvasContext2d, "getCanvasContext2d");
