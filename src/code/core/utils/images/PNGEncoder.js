var PNGEncoder = class {
  static {
    __name(this, "PNGEncoder");
  }
  static encode(bitmapData) {
    let width = Math.max(1, Math.floor(bitmapData.width));
    let height = Math.max(1, Math.floor(bitmapData.height));
    let uint8Array = new Uint8Array(width * height * 4);
    let offset = 0;
    for (let i = 0; i < height; i++)
      for (let j = 0; j < width; j++) {
        let pixel = bitmapData.getPixel32(j, i) >>> 0;
        uint8Array[offset++] = (pixel >>> 16) & 255;
        uint8Array[offset++] = (pixel >>> 8) & 255;
        uint8Array[offset++] = pixel & 255;
        uint8Array[offset++] = (pixel >>> 24) & 255;
      }
    return ByteArray.fromBytesCopy(encodePng({ width, height, data: uint8Array }));
  }
};
