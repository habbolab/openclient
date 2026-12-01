function ensureIsBuffer(i, e) {
  if (!(i instanceof PixiBuffer)) {
    let t = e ? BufferUsage.INDEX : BufferUsage.VERTEX;
    if (i instanceof Array) {
      if (e) {
        i = new Uint32Array(i);
        t = BufferUsage.INDEX | BufferUsage.COPY_DST;
      } else {
        i = new Float32Array(i);
        t = BufferUsage.VERTEX | BufferUsage.COPY_DST;
      }
    }
    i = new PixiBuffer({ data: i, label: e ? "index-mesh-buffer" : "vertex-mesh-buffer", usage: t });
  }
  return i;
}
var initEnsureIsBuffer = __esm(() => {
  "use strict";

  initBuffer();
  initBufferUsage();
  __name(ensureIsBuffer, "ensureIsBuffer");
});
