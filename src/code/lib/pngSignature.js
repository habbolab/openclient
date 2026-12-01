var pngSignature = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
function writeSignature(i) {
  i.writeBytes(pngSignature);
}
__name(writeSignature, "writeSignature");
function checkSignature(i) {
  if (!hasPngSignature(i.readBytes(pngSignature.length))) throw new Error("wrong PNG signature");
}
__name(checkSignature, "checkSignature");
function hasPngSignature(i) {
  if (i.length < pngSignature.length) return false;
  for (let e = 0; e < pngSignature.length; e++) if (i[e] !== pngSignature[e]) return false;
  return true;
}
__name(hasPngSignature, "hasPngSignature");
