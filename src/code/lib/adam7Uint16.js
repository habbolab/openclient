var adam7Uint16 = new Uint16Array([255]);
var adam7Uint8 = new Uint8Array(adam7Uint16.buffer);
var adam7IsLittleEndian = adam7Uint8[0] === 255;
function decodeInterlaceAdam7(image) {
  let { data, width, height, channels, depth } = image;
  let passes = [
    { x: 0, y: 0, xStep: 8, yStep: 8 },
    { x: 4, y: 0, xStep: 8, yStep: 8 },
    { x: 0, y: 4, xStep: 4, yStep: 8 },
    { x: 2, y: 0, xStep: 4, yStep: 4 },
    { x: 0, y: 2, xStep: 2, yStep: 4 },
    { x: 1, y: 0, xStep: 2, yStep: 2 },
    { x: 0, y: 1, xStep: 1, yStep: 2 },
  ];
  let bytesPerPixel = Math.ceil(depth / 8) * channels;
  let uint8Array = new Uint8Array(height * width * bytesPerPixel);
  let offset = 0;
  for (let i = 0; i < 7; i++) {
    let pass = passes[i];
    let passWidth = Math.ceil((width - pass.x) / pass.xStep);
    let passHeight = Math.ceil((height - pass.y) / pass.yStep);
    if (passWidth <= 0 || passHeight <= 0) continue;
    let scanlineLength = passWidth * bytesPerPixel;
    let uint8Array2 = new Uint8Array(scanlineLength);
    for (let j = 0; j < passHeight; j++) {
      let filterType = data[offset++];
      let scanline = data.subarray(offset, offset + scanlineLength);
      offset += scanlineLength;
      let uint8Array3 = new Uint8Array(scanlineLength);
      applyUnfilter(filterType, scanline, uint8Array3, uint8Array2, scanlineLength, bytesPerPixel);
      uint8Array2.set(uint8Array3);
      for (let column = 0; column < passWidth; column++) {
        let pixelX = pass.x + column * pass.xStep;
        let pixelY = pass.y + j * pass.yStep;
        if (!(pixelX >= width || pixelY >= height))
          for (let byteIndex = 0; byteIndex < bytesPerPixel; byteIndex++)
            uint8Array[(pixelY * width + pixelX) * bytesPerPixel + byteIndex] =
              uint8Array3[column * bytesPerPixel + byteIndex];
      }
    }
  }
  if (depth === 16) {
    let uint16Array = new Uint16Array(uint8Array.buffer);
    if (adam7IsLittleEndian) for (let i = 0; i < uint16Array.length; i++) uint16Array[i] = swap16(uint16Array[i]);
    return uint16Array;
  } else return uint8Array;
}
__name(decodeInterlaceAdam7, "decodeInterlaceAdam7");
function swap16(value) {
  return ((value & 255) << 8) | ((value >> 8) & 255);
}
__name(swap16, "swap16");
