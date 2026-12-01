var PNGEncoder = class {
  static {
    __name(this, "PNGEncoder");
  }
  static encode(e) {
    let t = Math.max(1, Math.floor(e.width));
    let r = Math.max(1, Math.floor(e.height));
    let a = new Uint8Array(t * r * 4);
    let s = 0;
    for (let o = 0; o < r; o++)
      for (let d = 0; d < t; d++) {
        let c = e.getPixel32(d, o) >>> 0;
        a[s++] = (c >>> 16) & 255;
        a[s++] = (c >>> 8) & 255;
        a[s++] = c & 255;
        a[s++] = (c >>> 24) & 255;
      }
    return ByteArray.fromBytesCopy(encodePng({ width: t, height: r, data: a }));
  }
};
