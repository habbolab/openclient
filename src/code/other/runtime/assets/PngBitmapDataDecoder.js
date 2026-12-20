var PngBitmapDataDecoder = class {
  static {
    __name(this, "PngBitmapDataDecoder");
  }
  decode(source) {
    let png = decodePng(source.toUint8Array());
    let pixels = this.normalizePngPixelData({
      channels: png.channels,
      data: png.data,
      depth: png.depth,
      height: png.height,
      palette: png.palette,
      transparency: png.transparency,
      width: png.width,
    });
    if (pixels.channels === 4 && (pixels.data instanceof Uint8Array || pixels.data instanceof Uint8ClampedArray))
      return BitmapData.fromRgbaBytes(png.width, png.height, pixels.data);
    let writeDecodedPixels = __name(
      (s) => this.writeNativePixels(s, pixels.channels, pixels.data),
      "writeDecodedPixels",
    );
    return pixels.channels === 1 || pixels.channels === 3
      ? BitmapData.fromPixelWriterToCanvas(png.width, png.height, writeDecodedPixels)
      : BitmapData.fromPixelWriter(png.width, png.height, writeDecodedPixels);
  }
  writeNativePixels(target, channels, data) {
    let count = Math.min(target.length, Math.floor(data.length / Math.max(1, channels)));
    let readIndex = 0;
    for (let i = 0; i < count; i++) {
      let gray = data[readIndex] ?? 0;
      let red = gray;
      let green = gray;
      let blue = gray;
      let alpha = 255;
      switch (channels) {
        case 2:
          alpha = data[readIndex + 1] ?? 255;
          break;
        case 3:
          green = data[readIndex + 1] ?? gray;
          blue = data[readIndex + 2] ?? green;
          break;
        default:
          if (channels >= 4) {
            green = data[readIndex + 1] ?? gray;
            blue = data[readIndex + 2] ?? green;
            alpha = data[readIndex + 3] ?? 255;
          }
          break;
      }
      target[i] = (((alpha & 255) << 24) | ((blue & 255) << 16) | ((green & 255) << 8) | (red & 255)) >>> 0;
      readIndex += channels;
    }
  }
  expandPackedGrayscale(packed, width, height, depth) {
    let uint8Array = new Uint8Array(width * height);
    let maxValue = (1 << depth) - 1;
    let samplesPerByte = Math.floor(8 / depth);
    let readIndex = 0;
    let writeIndex = 0;
    for (let i = 0; i < height; i++) {
      let x = 0;
      for (; x < width;) {
        let byte = packed[readIndex++] ?? 0;
        for (let u = 0; u < samplesPerByte && x < width; u++) {
          let shift = 8 - (u + 1) * depth;
          let value = (byte >> shift) & maxValue;
          uint8Array[writeIndex++] = Math.round((value / maxValue) * 255);
          x++;
        }
      }
    }
    return uint8Array;
  }
  addGrayscaleKeyAlpha(gray, keyValue) {
    let uint8Array = new Uint8Array(gray.length * 2);
    let readIndex = 0;
    let writeIndex = 0;
    for (; readIndex < gray.length;) {
      let value = gray[readIndex++] ?? 0;
      uint8Array[writeIndex++] = value;
      uint8Array[writeIndex++] = value === keyValue ? 0 : 255;
    }
    return uint8Array;
  }
  applyTransparencyKey(data, channels, key) {
    if (channels === 1) {
      let a = data.constructor;
      let s = new a((data.length / channels) * 2);
      let o = data instanceof Uint16Array ? 65535 : 255;
      let d = key[0] ?? 0;
      let c = 0;
      let f = 0;
      for (; c < data.length;) {
        let l = data[c++] ?? 0;
        s[f++] = l;
        s[f++] = l === d ? 0 : o;
      }
      return { channels: 2, data: s };
    }
    if (channels === 3) {
      let a = data.constructor;
      let s = new a((data.length / channels) * 4);
      let o = data instanceof Uint16Array ? 65535 : 255;
      let d = 0;
      let c = 0;
      for (; d < data.length;) {
        let f = data[d++] ?? 0;
        let l = data[d++] ?? 0;
        let b = data[d++] ?? 0;
        s[c++] = f;
        s[c++] = l;
        s[c++] = b;
        s[c++] = f === (key[0] ?? 0) && l === (key[1] ?? 0) && b === (key[2] ?? 0) ? 0 : o;
      }
      return { channels: 4, data: s };
    }
    return { channels, data };
  }
  normalizePngPixelData(png) {
    if (png.palette?.length)
      return {
        channels: png.palette[0]?.length ?? 4,
        data: convertIndexedToRgb({
          channels: png.channels ?? 1,
          data: png.data,
          depth: png.depth ?? 8,
          height: png.height,
          palette: png.palette,
          text: {},
          transparency: png.transparency,
          width: png.width,
        }),
      };
    if ((png.depth ?? 8) < 8 && (png.channels ?? 1) === 1) {
      let expanded = this.expandPackedGrayscale(png.data, png.width, png.height, png.depth ?? 8);
      if ((png.transparency?.length ?? 0) === 1) {
        let maxValue = (1 << (png.depth ?? 8)) - 1;
        let key = png.transparency?.[0] ?? 0;
        let scaledKey = maxValue > 0 ? Math.round((key / maxValue) * 255) : key;
        return { channels: 2, data: this.addGrayscaleKeyAlpha(expanded, scaledKey) };
      }
      return { channels: 1, data: expanded };
    }
    return (png.transparency?.length ?? 0) > 0
      ? this.applyTransparencyKey(
          png.data,
          Math.max(1, png.channels ?? Math.round(png.data.length / (png.width * png.height))),
          png.transparency,
        )
      : {
          channels: Math.max(1, png.channels ?? Math.round(png.data.length / (png.width * png.height))),
          data: png.data,
        };
  }
};
