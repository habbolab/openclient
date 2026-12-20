function bytesToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i] ?? 0);
  return typeof btoa == "function" ? btoa(binary) : "";
}
__name(bytesToBase64, "bytesToBase64");
