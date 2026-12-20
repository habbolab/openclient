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
      (targetPixels) => this.writeNativePixels(targetPixels, pixels.channels, pixels.data),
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
        for (let sampleIndex = 0; sampleIndex < samplesPerByte && x < width; sampleIndex++) {
          let shift = 8 - (sampleIndex + 1) * depth;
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
      let arrayType = data.constructor;
      let output = new arrayType((data.length / channels) * 2);
      let opaqueAlpha = data instanceof Uint16Array ? 65535 : 255;
      let keyValue = key[0] ?? 0;
      let readIndex = 0;
      let writeIndex = 0;
      for (; readIndex < data.length;) {
        let value = data[readIndex++] ?? 0;
        output[writeIndex++] = value;
        output[writeIndex++] = value === keyValue ? 0 : opaqueAlpha;
      }
      return { channels: 2, data: output };
    }
    if (channels === 3) {
      let arrayType = data.constructor;
      let output = new arrayType((data.length / channels) * 4);
      let opaqueAlpha = data instanceof Uint16Array ? 65535 : 255;
      let readIndex = 0;
      let writeIndex = 0;
      for (; readIndex < data.length;) {
        let red = data[readIndex++] ?? 0;
        let green = data[readIndex++] ?? 0;
        let blue = data[readIndex++] ?? 0;
        output[writeIndex++] = red;
        output[writeIndex++] = green;
        output[writeIndex++] = blue;
        output[writeIndex++] =
          red === (key[0] ?? 0) && green === (key[1] ?? 0) && blue === (key[2] ?? 0) ? 0 : opaqueAlpha;
      }
      return { channels: 4, data: output };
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
