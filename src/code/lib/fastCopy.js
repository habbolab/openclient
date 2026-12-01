function fastCopy(i, e, t, r) {
  t ?? (t = 0);
  r ?? (r = Math.min(i.byteLength - t, e.byteLength));
  if (!(t & 7) && !(r & 7)) {
    let a = r / 8;
    new Float64Array(e, 0, a).set(new Float64Array(i, t, a));
  } else if (!(t & 3) && !(r & 3)) {
    let a = r / 4;
    new Float32Array(e, 0, a).set(new Float32Array(i, t, a));
  } else new Uint8Array(e).set(new Uint8Array(i, t, r));
}
var initFastCopy = __esm(() => {
  "use strict";

  __name(fastCopy, "fastCopy");
});
