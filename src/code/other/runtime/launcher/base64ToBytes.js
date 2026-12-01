function base64ToBytes(i) {
  let e = typeof atob == "function" ? atob(i) : "";
  let t = new Uint8Array(e.length);
  for (let r = 0; r < e.length; r++) t[r] = e.charCodeAt(r) & 255;
  return t;
}
__name(base64ToBytes, "base64ToBytes_");
