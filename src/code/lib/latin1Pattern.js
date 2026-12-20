var latin1Pattern = /^[\u0000-\u00FF]*$/;
function validateLatin1(text) {
  if (!latin1Pattern.test(text)) throw new Error("invalid latin1 text");
}
__name(validateLatin1, "validateLatin1");
function decodetEXt(textChunks, reader, length) {
  let keyword = readKeyword(reader);
  textChunks[keyword] = readLatin1(reader, length - keyword.length - 1);
}
__name(decodetEXt, "decodetEXt");
function encodetEXt(writer, keyword, text) {
  validateKeyword(keyword);
  validateLatin1(text);
  let chunkLength = keyword.length + 1 + text.length;
  writer.writeUint32(chunkLength);
  writer.writeChars(textChunkType);
  writer.writeChars(keyword);
  writer.writeByte(nullSeparator);
  writer.writeChars(text);
  writeCrc(writer, chunkLength + 4);
}
__name(encodetEXt, "encodetEXt");
function readKeyword(reader) {
  for (reader.mark(); reader.readByte() !== nullSeparator;);
  let offset = reader.offset;
  reader.reset();
  let keyword = latin1Decoder.decode(reader.readBytes(offset - reader.offset - 1));
  reader.skip(1);
  validateKeyword(keyword);
  return keyword;
}
__name(readKeyword, "readKeyword");
function readLatin1(reader, length) {
  return latin1Decoder.decode(reader.readBytes(length));
}
__name(readLatin1, "readLatin1");
