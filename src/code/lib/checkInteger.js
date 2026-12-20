function checkInteger(value, name) {
  if (Number.isInteger(value) && value > 0) return value;
  throw new TypeError(`${name} must be a positive integer`);
}
__name(checkInteger, "checkInteger");
function getColorType(options, indexed) {
  let { channels: channels = 4, depth: depth = 8 } = options;
  if (channels !== 4 && channels !== 3 && channels !== 2 && channels !== 1)
    throw new RangeError(`unsupported number of channels: ${channels}`);
  let result = { channels, depth, colorType: ColorType.UNKNOWN };
  switch (channels) {
    case 4:
      result.colorType = ColorType.TRUECOLOUR_ALPHA;
      break;
    case 3:
      result.colorType = ColorType.TRUECOLOUR;
      break;
    case 1:
      if (indexed) {
        result.colorType = ColorType.INDEXED_COLOUR;
      } else {
        result.colorType = ColorType.GREYSCALE;
      }
      break;
    case 2:
      result.colorType = ColorType.GREYSCALE_ALPHA;
      break;
    default:
      throw new Error("unsupported number of channels");
  }
  return result;
}
__name(getColorType, "getColorType");
function writeDataBytes(data, writer, count, offset) {
  for (let i = 0; i < count; i++) writer.writeByte(data[offset++]);
  return offset;
}
__name(writeDataBytes, "writeDataBytes");
function writeDataInterlaced(image, data, writer, offset) {
  let passes = [
    { x: 0, y: 0, xStep: 8, yStep: 8 },
    { x: 4, y: 0, xStep: 8, yStep: 8 },
    { x: 0, y: 4, xStep: 4, yStep: 8 },
    { x: 2, y: 0, xStep: 4, yStep: 4 },
    { x: 0, y: 2, xStep: 2, yStep: 4 },
    { x: 1, y: 0, xStep: 2, yStep: 2 },
    { x: 0, y: 1, xStep: 1, yStep: 2 },
  ];
  let { width, height, channels, depth } = image;
  let bytesPerPixel;
  if (depth === 16) {
    bytesPerPixel = (channels * depth) / 8 / 2;
  } else {
    bytesPerPixel = (channels * depth) / 8;
  }
  for (let i = 0; i < 7; i++) {
    let pass = passes[i];
    let passWidth = Math.floor((width - pass.x + pass.xStep - 1) / pass.xStep);
    let passHeight = Math.floor((height - pass.y + pass.yStep - 1) / pass.yStep);
    if (passWidth <= 0 || passHeight <= 0) continue;
    let rowLength = passWidth * bytesPerPixel;
    for (let j = 0; j < passHeight; j++) {
      let y = pass.y + j * pass.yStep;
      let row = depth <= 8 ? new Uint8Array(rowLength) : new Uint16Array(rowLength);
      let rowIndex = 0;
      for (let k = 0; k < passWidth; k++) {
        let x = pass.x + k * pass.xStep;
        if (x < width && y < height) {
          let sourceOffset = (y * width + x) * bytesPerPixel;
          for (let k = 0; k < bytesPerPixel; k++) row[rowIndex++] = data[sourceOffset + k];
        }
      }
      writer.writeByte(0);
      if (depth === 8) writer.writeBytes(row);
      else if (depth === 16)
        for (let value of row) {
          writer.writeByte((value >> 8) & 255);
          writer.writeByte(value & 255);
        }
    }
  }
  return offset;
}
__name(writeDataInterlaced, "writeDataInterlaced");
function writeDataUint16(data, writer, count, offset) {
  for (let i = 0; i < count; i++) writer.writeUint16(data[offset++]);
  return offset;
}
__name(writeDataUint16, "writeDataUint16");
function convertIndexedToRgb(image) {
  let palette = image.palette;
  let depth = image.depth;
  if (!palette) throw new Error("Color palette is undefined.");
  checkDataSize(image);
  let pixelCount = image.width * image.height;
  let rgbLength = pixelCount * palette[0].length;
  let uint8Array = new Uint8Array(rgbLength);
  let pixelIndex = 0;
  let outOffset = 0;
  let uint8Array2 = new Uint8Array(pixelCount);
  let mask = 255;
  switch (depth) {
    case 1:
      mask = 128;
      break;
    case 2:
      mask = 192;
      break;
    case 4:
      mask = 240;
      break;
    case 8:
      mask = 255;
      break;
    default:
      throw new Error("Incorrect depth value");
  }
  for (let byte of image.data) {
    let bitMask = mask;
    let bitShift = 8;
    for (
      ;
      bitMask &&
      ((bitShift -= depth),
      (uint8Array2[pixelIndex++] = (byte & bitMask) >> bitShift),
      (bitMask = bitMask >> depth),
      pixelIndex % image.width !== 0);
    );
  }
  if (image.palette)
    for (let paletteIndex of uint8Array2) {
      let color = image.palette.at(paletteIndex);
      if (!color) throw new Error("Incorrect index of palette color");
      uint8Array.set(color, outOffset);
      outOffset += color.length;
    }
  return uint8Array;
}
__name(convertIndexedToRgb, "convertIndexedToRgb");
function checkDataSize(image) {
  let expectedSize =
    image.depth < 8
      ? Math.ceil((image.width * image.depth) / 8) * image.height * image.channels
      : image.width * image.height * image.channels;
  if (image.data.length !== expectedSize)
    throw new RangeError(`wrong data size. Found ${image.data.length}, expected ${expectedSize}`);
}
__name(checkDataSize, "checkDataSize");
function decodePng(data, options) {
  return new PngDecoder(data, options).decode();
}
__name(decodePng, "decodePng");
function encodePng(image, options) {
  return new PngEncoder(image, options).encode();
}
__name(encodePng, "encodePng");
