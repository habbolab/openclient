function isImageDataContext(context) {
  return context != null && "getImageData" in context;
}
__name(isImageDataContext, "isCanvasContext2D");
