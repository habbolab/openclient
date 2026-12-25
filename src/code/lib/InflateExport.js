var InflateExport = PakoInflateStream;
var inflateExport = pakoInflateBuffer;
var inflateRawExport = pakoInflateRaw;
var ungzipExport = pakoInflateBuffer;
var inflateConstants = pakoZlibConstants;
var inflateModule = {
  Inflate: InflateExport,
  inflate: inflateExport,
  inflateRaw: inflateRawExport,
  ungzip: ungzipExport,
  constants: inflateConstants,
};
var {
  Deflate: deflateStreamClass,
  deflate: deflateBuffer,
  deflateRaw: deflateRawBuffer,
  gzip: gzipBuffer,
} = deflateModule;
var {
  Inflate: inflateStreamClass,
  inflate: inflateBuffer,
  inflateRaw: inflateRawBuffer,
  ungzip: ungzipBuffer,
} = inflateModule;
var pngPakoDeflate = deflateBuffer;
var PngPakoInflate = inflateStreamClass;
var pngPakoInflate = inflateBuffer;
var pngCrcTable = [];
for (let i = 0; i < 256; i++) {
  let e = i;
  for (let t = 0; t < 8; t++)
    if (e & 1) {
      e = 3988292384 ^ (e >>> 1);
    } else {
      e = e >>> 1;
    }
  pngCrcTable[i] = e;
}
var crcMask = 4294967295;
function updateCrc(initialCrc, data, length) {
  let crcValue = initialCrc;
  for (let i = 0; i < length; i++) crcValue = pngCrcTable[(crcValue ^ data[i]) & 255] ^ (crcValue >>> 8);
  return crcValue;
}
__name(updateCrc, "updateCrc");
function crc(data, length) {
  return (updateCrc(crcMask, data, length) ^ crcMask) >>> 0;
}
__name(crc, "crc");
function checkCrc(buffer, length, chunkType) {
  let expectedCrc = buffer.readUint32();
  let actualCrc = crc(new Uint8Array(buffer.buffer, buffer.byteOffset + buffer.offset - length - 4, length), length);
  if (actualCrc !== expectedCrc)
    throw new Error(`CRC mismatch for chunk ${chunkType}. Expected ${expectedCrc}, found ${actualCrc}`);
}
__name(checkCrc, "checkCrc");
function writeCrc(buffer, length) {
  buffer.writeUint32(crc(new Uint8Array(buffer.buffer, buffer.byteOffset + buffer.offset - length, length), length));
}
__name(writeCrc, "writeCrc");
function unfilterNone(source, target, length) {
  for (let byteIndex = 0; byteIndex < length; byteIndex++) target[byteIndex] = source[byteIndex];
}
__name(unfilterNone, "unfilterNone");
function unfilterSub(source, target, length, bytesPerPixel) {
  let byteIndex = 0;
  for (; byteIndex < bytesPerPixel; byteIndex++) target[byteIndex] = source[byteIndex];
  for (; byteIndex < length; byteIndex++)
    target[byteIndex] = (source[byteIndex] + target[byteIndex - bytesPerPixel]) & 255;
}
__name(unfilterSub, "unfilterSub");
function unfilterUp(source, target, previousLine, length) {
  let byteIndex = 0;
  if (previousLine.length === 0) for (; byteIndex < length; byteIndex++) target[byteIndex] = source[byteIndex];
  else for (; byteIndex < length; byteIndex++) target[byteIndex] = (source[byteIndex] + previousLine[byteIndex]) & 255;
}
__name(unfilterUp, "unfilterUp");
function unfilterAverage(source, target, previousLine, length, bytesPerPixel) {
  let byteIndex = 0;
  if (previousLine.length === 0) {
    for (; byteIndex < bytesPerPixel; byteIndex++) target[byteIndex] = source[byteIndex];
    for (; byteIndex < length; byteIndex++)
      target[byteIndex] = (source[byteIndex] + (target[byteIndex - bytesPerPixel] >> 1)) & 255;
  } else {
    for (; byteIndex < bytesPerPixel; byteIndex++)
      target[byteIndex] = (source[byteIndex] + (previousLine[byteIndex] >> 1)) & 255;
    for (; byteIndex < length; byteIndex++)
      target[byteIndex] =
        (source[byteIndex] + ((target[byteIndex - bytesPerPixel] + previousLine[byteIndex]) >> 1)) & 255;
  }
}
__name(unfilterAverage, "unfilterAverage");
function unfilterPaeth(source, target, previousLine, length, bytesPerPixel) {
  let byteIndex = 0;
  if (previousLine.length === 0) {
    for (; byteIndex < bytesPerPixel; byteIndex++) target[byteIndex] = source[byteIndex];
    for (; byteIndex < length; byteIndex++)
      target[byteIndex] = (source[byteIndex] + target[byteIndex - bytesPerPixel]) & 255;
  } else {
    for (; byteIndex < bytesPerPixel; byteIndex++)
      target[byteIndex] = (source[byteIndex] + previousLine[byteIndex]) & 255;
    for (; byteIndex < length; byteIndex++)
      target[byteIndex] =
        (source[byteIndex] +
          paethPredictor(
            target[byteIndex - bytesPerPixel],
            previousLine[byteIndex],
            previousLine[byteIndex - bytesPerPixel],
          )) &
        255;
  }
}
__name(unfilterPaeth, "unfilterPaeth");
function paethPredictor(left, up, upLeft) {
  let estimate = left + up - upLeft;
  let distanceLeft = Math.abs(estimate - left);
  let distanceUp = Math.abs(estimate - up);
  let distanceUpLeft = Math.abs(estimate - upLeft);
  return distanceLeft <= distanceUp && distanceLeft <= distanceUpLeft
    ? left
    : distanceUp <= distanceUpLeft
      ? up
      : upLeft;
}
__name(paethPredictor, "paethPredictor");
function applyUnfilter(filterType, source, target, previousLine, length, bytesPerPixel) {
  switch (filterType) {
    case 0:
      unfilterNone(source, target, length);
      break;
    case 1:
      unfilterSub(source, target, length, bytesPerPixel);
      break;
    case 2:
      unfilterUp(source, target, previousLine, length);
      break;
    case 3:
      unfilterAverage(source, target, previousLine, length, bytesPerPixel);
      break;
    case 4:
      unfilterPaeth(source, target, previousLine, length, bytesPerPixel);
      break;
    default:
      throw new Error(`Unsupported filter: ${filterType}`);
  }
}
__name(applyUnfilter, "applyUnfilter");
