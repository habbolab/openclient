function copyAndReleaseCanvas(i) {
  let e = null;
  let t = false;
  try {
    e = createCanvasSurface(i.width, i.height);
    let r = getCanvasContext2d(e);
    return r == null ? null : (r.drawImage(i, 0, 0), (t = true), e);
  } finally {
    try {
      i.getContext("webgpu")?.unconfigure();
    } finally {
      i.width = 0;
      i.height = 0;
      if (!t && e != null) {
        e.width = 0;
        e.height = 0;
      }
    }
  }
}
__name(copyAndReleaseCanvas, "copyAndReleaseCanvas");
