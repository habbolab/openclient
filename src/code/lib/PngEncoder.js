var defaultZlibOptions = { level: 3 };
var PngEncoder = class extends IOBuffer {
  static {
    __name(this, "PngEncoder");
  }
  _png;
  _zlibOptions;
  _colorType;
  _interlaceMethod;
  constructor(png, options = {}) {
    super();
    this._colorType = ColorType.UNKNOWN;
    this._zlibOptions = { ...defaultZlibOptions, ...options.zlib };
    this._png = this._checkData(png);
    this._interlaceMethod =
      (options.interlace === "Adam7" ? InterlaceMethod.ADAM7 : InterlaceMethod.NO_INTERLACE) ??
      InterlaceMethod.NO_INTERLACE;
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
    if (this._png.text) for (let [keyword, value] of Object.entries(this._png.text)) encodetEXt(this, keyword, value);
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
    let chunkLength = this._png.palette?.length * 3;
    this.writeUint32(chunkLength);
    this.writeChars("PLTE");
    for (let color of this._png.palette) {
      this.writeByte(color[0]);
      this.writeByte(color[1]);
      this.writeByte(color[2]);
    }
    writeCrc(this, 4 + chunkLength);
  }
  encodeTRNS() {
    let transparentColors = this._png.palette.filter((color) => color.at(-1) !== 255);
    this.writeUint32(transparentColors.length);
    this.writeChars("tRNS");
    for (let color of transparentColors) this.writeByte(color.at(-1));
    writeCrc(this, 4 + transparentColors.length);
  }
  encodeIDAT(data) {
    this.writeUint32(data.length);
    this.writeChars("IDAT");
    this.writeBytes(data);
    writeCrc(this, data.length + 4);
  }
  encodeData() {
    let { width: png, height: png2, channels: png3, depth, data } = this._png;
    let rowLength = depth <= 8 ? Math.ceil((png * depth) / 8) * png3 : Math.ceil((((png * depth) / 8) * png3) / 2);
    let raw = new IOBuffer().setBigEndian();
    let offset = 0;
    if (this._interlaceMethod === InterlaceMethod.NO_INTERLACE)
      for (let i = 0; i < png2; i++) {
        raw.writeByte(0);
        if (depth === 16) {
          offset = writeDataUint16(data, raw, rowLength, offset);
        } else {
          offset = writeDataBytes(data, raw, rowLength, offset);
        }
      }
    else if (this._interlaceMethod === InterlaceMethod.ADAM7) {
      offset = writeDataInterlaced(this._png, data, raw, offset);
    }
    let rawBytes = raw.toArray();
    let compressed = pngPakoDeflate(rawBytes, this._zlibOptions);
    this.encodeIDAT(compressed);
  }
  _checkData(png) {
    let { colorType, channels: colorType2, depth: colorType3 } = getColorType(png, png.palette);
    let checked = {
      width: checkInteger(png.width, "width"),
      height: checkInteger(png.height, "height"),
      channels: colorType2,
      data: png.data,
      depth: colorType3,
      text: png.text,
      palette: png.palette,
    };
    this._colorType = colorType;
    let expectedSize =
      colorType3 < 8
        ? Math.ceil((checked.width * colorType3) / 8) * checked.height * colorType2
        : checked.width * checked.height * colorType2;
    if (checked.data.length !== expectedSize)
      throw new RangeError(`wrong data size. Found ${checked.data.length}, expected ${expectedSize}`);
    return checked;
  }
};
