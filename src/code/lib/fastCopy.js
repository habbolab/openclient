function fastCopy(source, destination, sourceOffset, byteLength) {
  sourceOffset ?? (sourceOffset = 0);
  byteLength ?? (byteLength = Math.min(source.byteLength - sourceOffset, destination.byteLength));
  if (!(sourceOffset & 7) && !(byteLength & 7)) {
    let a = byteLength / 8;
    new Float64Array(destination, 0, a).set(new Float64Array(source, sourceOffset, a));
  } else if (!(sourceOffset & 3) && !(byteLength & 3)) {
    let a = byteLength / 4;
    new Float32Array(destination, 0, a).set(new Float32Array(source, sourceOffset, a));
  } else new Uint8Array(destination).set(new Uint8Array(source, sourceOffset, byteLength));
}
var initFastCopy = __esm(() => {
  "use strict";

  __name(fastCopy, "fastCopy");
});
