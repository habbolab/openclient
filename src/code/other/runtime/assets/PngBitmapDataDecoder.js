var PngBitmapDataDecoder = class {
  static {
    __name(this, "PngBitmapDataDecoder");
  }
  decode(e) {
    let t = decodePng(e.toUint8Array());
    let r = this.normalizePngPixelData({
      channels: t.channels,
      data: t.data,
      depth: t.depth,
      height: t.height,
      palette: t.palette,
      transparency: t.transparency,
      width: t.width,
    });
    if (r.channels === 4 && (r.data instanceof Uint8Array || r.data instanceof Uint8ClampedArray))
      return BitmapData.fromRgbaBytes(t.width, t.height, r.data);
    let a = __name((s) => this.writeNativePixels(s, r.channels, r.data), "writeDecodedPixels");
    return r.channels === 1 || r.channels === 3
      ? BitmapData.fromPixelWriterToCanvas(t.width, t.height, a)
      : BitmapData.fromPixelWriter(t.width, t.height, a);
  }
  writeNativePixels(e, t, r) {
    let a = Math.min(e.length, Math.floor(r.length / Math.max(1, t)));
    let s = 0;
    for (let i = 0; i < a; i++) {
      let d = r[s] ?? 0;
      let c = d;
      let f = d;
      let l = d;
      let b = 255;
      switch (t) {
        case 2:
          b = r[s + 1] ?? 255;
          break;
        case 3:
          f = r[s + 1] ?? d;
          l = r[s + 2] ?? f;
          break;
        default:
          if (t >= 4) {
            f = r[s + 1] ?? d;
            l = r[s + 2] ?? f;
            b = r[s + 3] ?? 255;
          }
          break;
      }
      e[i] = (((b & 255) << 24) | ((l & 255) << 16) | ((f & 255) << 8) | (c & 255)) >>> 0;
      s += t;
    }
  }
  expandPackedGrayscale(e, t, r, a) {
    let uint8Array = new Uint8Array(t * r);
    let o = (1 << a) - 1;
    let d = Math.floor(8 / a);
    let c = 0;
    let f = 0;
    for (let i = 0; i < r; i++) {
      let b = 0;
      for (; b < t;) {
        let _ = e[c++] ?? 0;
        for (let u = 0; u < d && b < t; u++) {
          let p = 8 - (u + 1) * a;
          let m = (_ >> p) & o;
          uint8Array[f++] = Math.round((m / o) * 255);
          b++;
        }
      }
    }
    return uint8Array;
  }
  addGrayscaleKeyAlpha(e, t) {
    let uint8Array = new Uint8Array(e.length * 2);
    let a = 0;
    let s = 0;
    for (; a < e.length;) {
      let o = e[a++] ?? 0;
      uint8Array[s++] = o;
      uint8Array[s++] = o === t ? 0 : 255;
    }
    return uint8Array;
  }
  applyTransparencyKey(e, t, r) {
    if (t === 1) {
      let a = e.constructor;
      let s = new a((e.length / t) * 2);
      let o = e instanceof Uint16Array ? 65535 : 255;
      let d = r[0] ?? 0;
      let c = 0;
      let f = 0;
      for (; c < e.length;) {
        let l = e[c++] ?? 0;
        s[f++] = l;
        s[f++] = l === d ? 0 : o;
      }
      return { channels: 2, data: s };
    }
    if (t === 3) {
      let a = e.constructor;
      let s = new a((e.length / t) * 4);
      let o = e instanceof Uint16Array ? 65535 : 255;
      let d = 0;
      let c = 0;
      for (; d < e.length;) {
        let f = e[d++] ?? 0;
        let l = e[d++] ?? 0;
        let b = e[d++] ?? 0;
        s[c++] = f;
        s[c++] = l;
        s[c++] = b;
        s[c++] = f === (r[0] ?? 0) && l === (r[1] ?? 0) && b === (r[2] ?? 0) ? 0 : o;
      }
      return { channels: 4, data: s };
    }
    return { channels: t, data: e };
  }
  normalizePngPixelData(e) {
    if (e.palette?.length)
      return {
        channels: e.palette[0]?.length ?? 4,
        data: convertIndexedToRgb({
          channels: e.channels ?? 1,
          data: e.data,
          depth: e.depth ?? 8,
          height: e.height,
          palette: e.palette,
          text: {},
          transparency: e.transparency,
          width: e.width,
        }),
      };
    if ((e.depth ?? 8) < 8 && (e.channels ?? 1) === 1) {
      let t = this.expandPackedGrayscale(e.data, e.width, e.height, e.depth ?? 8);
      if ((e.transparency?.length ?? 0) === 1) {
        let r = (1 << (e.depth ?? 8)) - 1;
        let a = e.transparency?.[0] ?? 0;
        let s = r > 0 ? Math.round((a / r) * 255) : a;
        return { channels: 2, data: this.addGrayscaleKeyAlpha(t, s) };
      }
      return { channels: 1, data: t };
    }
    return (e.transparency?.length ?? 0) > 0
      ? this.applyTransparencyKey(
          e.data,
          Math.max(1, e.channels ?? Math.round(e.data.length / (e.width * e.height))),
          e.transparency,
        )
      : { channels: Math.max(1, e.channels ?? Math.round(e.data.length / (e.width * e.height))), data: e.data };
  }
};
