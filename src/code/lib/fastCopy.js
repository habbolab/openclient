function fastCopy(source, destination, sourceOffset, byteLength) {
  sourceOffset ?? (sourceOffset = 0);
  byteLength ?? (byteLength = Math.min(source.byteLength - sourceOffset, destination.byteLength));
  if (!(sourceOffset & 7) && !(byteLength & 7)) {
    let float64Count = byteLength / 8;
    new Float64Array(destination, 0, float64Count).set(new Float64Array(source, sourceOffset, float64Count));
  } else if (!(sourceOffset & 3) && !(byteLength & 3)) {
    let float32Count = byteLength / 4;
    new Float32Array(destination, 0, float32Count).set(new Float32Array(source, sourceOffset, float32Count));
  } else new Uint8Array(destination).set(new Uint8Array(source, sourceOffset, byteLength));
}
var initFastCopy = __esm(() => {
  "use strict";

  __name(fastCopy, "fastCopy");
});
