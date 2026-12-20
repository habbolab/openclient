function ensureIsBuffer(buffer, isIndex) {
  if (!(buffer instanceof PixiBuffer)) {
    let usage = isIndex ? BufferUsage.INDEX : BufferUsage.VERTEX;
    if (buffer instanceof Array) {
      if (isIndex) {
        buffer = new Uint32Array(buffer);
        usage = BufferUsage.INDEX | BufferUsage.COPY_DST;
      } else {
        buffer = new Float32Array(buffer);
        usage = BufferUsage.VERTEX | BufferUsage.COPY_DST;
      }
    }
    buffer = new PixiBuffer({ data: buffer, label: isIndex ? "index-mesh-buffer" : "vertex-mesh-buffer", usage });
  }
  return buffer;
}
var initEnsureIsBuffer = __esm(() => {
  "use strict";

  initBuffer();
  initBufferUsage();
  __name(ensureIsBuffer, "ensureIsBuffer");
});
