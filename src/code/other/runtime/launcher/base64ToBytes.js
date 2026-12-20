function base64ToBytes(base64) {
  let binary = typeof atob == "function" ? atob(base64) : "";
  let uint8Array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) uint8Array[i] = binary.charCodeAt(i) & 255;
  return uint8Array;
}
__name(base64ToBytes, "base64ToBytes_");
