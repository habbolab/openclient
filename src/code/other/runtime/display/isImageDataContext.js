function isImageDataContext(i) {
  return i != null && "getImageData" in i;
}
__name(isImageDataContext, "isCanvasContext2D");
