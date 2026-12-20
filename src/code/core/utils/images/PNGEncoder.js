var PNGEncoder = class {
  static {
    __name(this, "PNGEncoder");
  }
  static encode(bitmapData) {
    let t = Math.max(1, Math.floor(bitmapData.width));
    let r = Math.max(1, Math.floor(bitmapData.height));
    let uint8Array = new Uint8Array(t * r * 4);
    let s = 0;
    for (let i = 0; i < r; i++)
      for (let j = 0; j < t; j++) {
        let c = bitmapData.getPixel32(j, i) >>> 0;
        uint8Array[s++] = (c >>> 16) & 255;
        uint8Array[s++] = (c >>> 8) & 255;
        uint8Array[s++] = c & 255;
        uint8Array[s++] = (c >>> 24) & 255;
      }
    return ByteArray.fromBytesCopy(encodePng({ width: t, height: r, data: uint8Array }));
  }
};
