function bytesToBase64(i) {
  let e = "";
  for (let t = 0; t < i.length; t++) e += String.fromCharCode(i[t] ?? 0);
  return typeof btoa == "function" ? btoa(e) : "";
}
__name(bytesToBase64, "bytesToBase64");
