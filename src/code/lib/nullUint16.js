var nullUint16 = new Uint16Array([255]);
var nullUint8 = new Uint8Array(nullUint16.buffer);
var pngIsLittleEndian = nullUint8[0] === 255;
var emptyRow = new Uint8Array(0);
function decodeInterlaceNull(image) {
  let { data, width, height, channels, depth } = image;
  let bytesPerPixel = Math.ceil(depth / 8) * channels;
  let bytesPerRow = Math.ceil((depth / 8) * channels * width);
  let uint8Array = new Uint8Array(height * bytesPerRow);
  let previousRow = emptyRow;
  let offset = 0;
  let filtered;
  let row;
  for (let i = 0; i < height; i++) {
    switch (
      ((filtered = data.subarray(offset + 1, offset + 1 + bytesPerRow)),
      (row = uint8Array.subarray(i * bytesPerRow, (i + 1) * bytesPerRow)),
      data[offset])
    ) {
      case 0:
        unfilterNone(filtered, row, bytesPerRow);
        break;
      case 1:
        unfilterSub(filtered, row, bytesPerRow, bytesPerPixel);
        break;
      case 2:
        unfilterUp(filtered, row, previousRow, bytesPerRow);
        break;
      case 3:
        unfilterAverage(filtered, row, previousRow, bytesPerRow, bytesPerPixel);
        break;
      case 4:
        unfilterPaeth(filtered, row, previousRow, bytesPerRow, bytesPerPixel);
        break;
      default:
        throw new Error(`Unsupported filter: ${data[offset]}`);
    }
    previousRow = row;
    offset += bytesPerRow + 1;
  }
  if (depth === 16) {
    let uint16Array = new Uint16Array(uint8Array.buffer);
    if (pngIsLittleEndian) for (let i = 0; i < uint16Array.length; i++) uint16Array[i] = swapBytes16(uint16Array[i]);
    return uint16Array;
  } else return uint8Array;
}
__name(decodeInterlaceNull, "decodeInterlaceNull");
function swapBytes16(value) {
  return ((value & 255) << 8) | ((value >> 8) & 255);
}
__name(swapBytes16, "swap16");
