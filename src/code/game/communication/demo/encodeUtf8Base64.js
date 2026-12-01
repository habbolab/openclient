function encodeUtf8Base64(i) {
  if (typeof btoa == "function") {
    let e = new TextEncoder().encode(i);
    let t = "";
    for (let r of e) t += String.fromCharCode(r);
    return btoa(t);
  }
  return Buffer.from(i, "utf-8").toString("base64");
}
__name(encodeUtf8Base64, "encodeUtf8Base64");
