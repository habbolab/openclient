var defaultZlibOptions = { level: 3 };
var PngEncoder = class extends IOBuffer {
  static {
    __name(this, "PngEncoder");
  }
  _png;
  _zlibOptions;
  _colorType;
  _interlaceMethod;
  constructor(e, t = {}) {
    super();
    this._colorType = ColorType.UNKNOWN;
    this._zlibOptions = { ...defaultZlibOptions, ...t.zlib };
    this._png = this._checkData(e);
    this._interlaceMethod =
      (t.interlace === "Adam7" ? InterlaceMethod.ADAM7 : InterlaceMethod.NO_INTERLACE) ?? InterlaceMethod.NO_INTERLACE;
    this.setBigEndian();
  }
  encode() {
    writeSignature(this);
    this.encodeIHDR();
    if (this._png.palette) {
      this.encodePLTE();
      if (this._png.palette[0].length === 4) {
        this.encodeTRNS();
      }
    }
    this.encodeData();
    if (this._png.text) for (let [e, t] of Object.entries(this._png.text)) encodetEXt(this, e, t);
    this.encodeIEND();
    return this.toArray();
  }
  encodeIHDR() {
    this.writeUint32(13);
    this.writeChars("IHDR");
    this.writeUint32(this._png.width);
    this.writeUint32(this._png.height);
    this.writeByte(this._png.depth);
    this.writeByte(this._colorType);
    this.writeByte(CompressionMethod.DEFLATE);
    this.writeByte(FilterMethod.ADAPTIVE);
    this.writeByte(this._interlaceMethod);
    writeCrc(this, 17);
  }
  encodeIEND() {
    this.writeUint32(0);
    this.writeChars("IEND");
    writeCrc(this, 4);
  }
  encodePLTE() {
    let e = this._png.palette?.length * 3;
    this.writeUint32(e);
    this.writeChars("PLTE");
    for (let t of this._png.palette) {
      this.writeByte(t[0]);
      this.writeByte(t[1]);
      this.writeByte(t[2]);
    }
    writeCrc(this, 4 + e);
  }
  encodeTRNS() {
    let e = this._png.palette.filter((t) => t.at(-1) !== 255);
    this.writeUint32(e.length);
    this.writeChars("tRNS");
    for (let t of e) this.writeByte(t.at(-1));
    writeCrc(this, 4 + e.length);
  }
  encodeIDAT(e) {
    this.writeUint32(e.length);
    this.writeChars("IDAT");
    this.writeBytes(e);
    writeCrc(this, e.length + 4);
  }
  encodeData() {
    let { width: png, height: png2, channels: png3, depth: a, data: s } = this._png;
    let o = a <= 8 ? Math.ceil((png * a) / 8) * png3 : Math.ceil((((png * a) / 8) * png3) / 2);
    let d = new IOBuffer().setBigEndian();
    let c = 0;
    if (this._interlaceMethod === InterlaceMethod.NO_INTERLACE)
      for (let i = 0; i < png2; i++) {
        d.writeByte(0);
        if (a === 16) {
          c = writeDataUint16(s, d, o, c);
        } else {
          c = writeDataBytes(s, d, o, c);
        }
      }
    else if (this._interlaceMethod === InterlaceMethod.ADAM7) {
      c = writeDataInterlaced(this._png, s, d, c);
    }
    let f = d.toArray();
    let l = pngPakoDeflate(f, this._zlibOptions);
    this.encodeIDAT(l);
  }
  _checkData(e) {
    let { colorType, channels: colorType2, depth: colorType3 } = getColorType(e, e.palette);
    let s = {
      width: checkInteger(e.width, "width"),
      height: checkInteger(e.height, "height"),
      channels: colorType2,
      data: e.data,
      depth: colorType3,
      text: e.text,
      palette: e.palette,
    };
    this._colorType = colorType;
    let o =
      colorType3 < 8 ? Math.ceil((s.width * colorType3) / 8) * s.height * colorType2 : s.width * s.height * colorType2;
    if (s.data.length !== o) throw new RangeError(`wrong data size. Found ${s.data.length}, expected ${o}`);
    return s;
  }
};
