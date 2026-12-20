function base64ToBytes(i) {
  let e = typeof atob == "function" ? atob(i) : "";
  let uint8Array = new Uint8Array(e.length);
  for (let i = 0; i < e.length; i++) uint8Array[i] = e.charCodeAt(i) & 255;
  return uint8Array;
}
__name(base64ToBytes, "base64ToBytes_");
