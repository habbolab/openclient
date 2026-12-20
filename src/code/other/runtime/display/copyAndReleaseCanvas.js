function copyAndReleaseCanvas(sourceCanvas) {
  let copyCanvas = null;
  let copied = false;
  try {
    copyCanvas = createCanvasSurface(sourceCanvas.width, sourceCanvas.height);
    let canvasContext2d = getCanvasContext2d(copyCanvas);
    return canvasContext2d == null
      ? null
      : (canvasContext2d.drawImage(sourceCanvas, 0, 0), (copied = true), copyCanvas);
  } finally {
    try {
      sourceCanvas.getContext("webgpu")?.unconfigure();
    } finally {
      sourceCanvas.width = 0;
      sourceCanvas.height = 0;
      if (!copied && copyCanvas != null) {
        copyCanvas.width = 0;
        copyCanvas.height = 0;
      }
    }
  }
}
__name(copyAndReleaseCanvas, "copyAndReleaseCanvas");
