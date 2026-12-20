function encodeUtf8Base64(text) {
  if (typeof btoa == "function") {
    let bytes = new TextEncoder().encode(text);
    let binary = "";
    for (let byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }
  return Buffer.from(text, "utf-8").toString("base64");
}
__name(encodeUtf8Base64, "encodeUtf8Base64");
