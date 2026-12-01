function getGraphicContextCanvas2d(i) {
  return i?.getContext("2d", { willReadFrequently: true }) ?? null;
}
__name(getGraphicContextCanvas2d, "getCanvasContext2d");
