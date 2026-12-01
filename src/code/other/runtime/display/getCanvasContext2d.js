function getCanvasContext2d(i) {
  return i?.getContext("2d", { willReadFrequently: true }) ?? null;
}
__name(getCanvasContext2d, "getCanvasContext2d");
