var latin1Pattern = /^[\u0000-\u00FF]*$/;
function validateLatin1(i) {
  if (!latin1Pattern.test(i)) throw new Error("invalid latin1 text");
}
__name(validateLatin1, "validateLatin1");
function decodetEXt(i, e, t) {
  let r = readKeyword(e);
  i[r] = readLatin1(e, t - r.length - 1);
}
__name(decodetEXt, "decodetEXt");
function encodetEXt(i, e, t) {
  validateKeyword(e);
  validateLatin1(t);
  let r = e.length + 1 + t.length;
  i.writeUint32(r);
  i.writeChars(textChunkType);
  i.writeChars(e);
  i.writeByte(nullSeparator);
  i.writeChars(t);
  writeCrc(i, r + 4);
}
__name(encodetEXt, "encodetEXt");
function readKeyword(i) {
  for (i.mark(); i.readByte() !== nullSeparator;);
  let offset = i.offset;
  i.reset();
  let t = latin1Decoder.decode(i.readBytes(offset - i.offset - 1));
  i.skip(1);
  validateKeyword(t);
  return t;
}
__name(readKeyword, "readKeyword");
function readLatin1(i, e) {
  return latin1Decoder.decode(i.readBytes(e));
}
__name(readLatin1, "readLatin1");
