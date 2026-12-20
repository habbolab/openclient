var pngSignature = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
function writeSignature(writer) {
  writer.writeBytes(pngSignature);
}
__name(writeSignature, "writeSignature");
function checkSignature(reader) {
  if (!hasPngSignature(reader.readBytes(pngSignature.length))) throw new Error("wrong PNG signature");
}
__name(checkSignature, "checkSignature");
function hasPngSignature(bytes) {
  if (bytes.length < pngSignature.length) return false;
  for (let i = 0; i < pngSignature.length; i++) if (bytes[i] !== pngSignature[i]) return false;
  return true;
}
__name(hasPngSignature, "hasPngSignature");
