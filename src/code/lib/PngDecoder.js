var PngDecoder = class extends IOBuffer {
  static {
    __name(this, "PngDecoder");
  }
  _checkCrc;
  _inflator;
  _png;
  _apng;
  _end;
  _hasPalette;
  _palette;
  _hasTransparency;
  _transparency;
  _compressionMethod;
  _filterMethod;
  _interlaceMethod;
  _colorType;
  _isAnimated;
  _numberOfFrames;
  _numberOfPlays;
  _frames;
  _writingDataChunks;
  constructor(e, t = {}) {
    super(e);
    let { checkCrc: r = false } = t;
    this._checkCrc = r;
    this._inflator = new PngPakoInflate();
    this._png = { width: -1, height: -1, channels: -1, data: new Uint8Array(0), depth: 1, text: {} };
    this._apng = {
      width: -1,
      height: -1,
      channels: -1,
      depth: 1,
      numberOfFrames: 1,
      numberOfPlays: 0,
      text: {},
      frames: [],
    };
    this._end = false;
    this._hasPalette = false;
    this._palette = [];
    this._hasTransparency = false;
    this._transparency = new Uint16Array(0);
    this._compressionMethod = CompressionMethod.UNKNOWN;
    this._filterMethod = FilterMethod.UNKNOWN;
    this._interlaceMethod = InterlaceMethod.UNKNOWN;
    this._colorType = ColorType.UNKNOWN;
    this._isAnimated = false;
    this._numberOfFrames = 1;
    this._numberOfPlays = 0;
    this._frames = [];
    this._writingDataChunks = false;
    this.setBigEndian();
  }
  decode() {
    for (checkSignature(this); !this._end;) {
      let e = this.readUint32();
      let t = this.readChars(4);
      this.decodeChunk(e, t);
    }
    this.decodeImage();
    return this._png;
  }
  decodeApng() {
    for (checkSignature(this); !this._end;) {
      let e = this.readUint32();
      let t = this.readChars(4);
      this.decodeApngChunk(e, t);
    }
    this.decodeApngImage();
    return this._apng;
  }
  decodeChunk(e, t) {
    let offset = this.offset;
    switch (t) {
      case "IHDR":
        this.decodeIHDR();
        break;
      case "PLTE":
        this.decodePLTE(e);
        break;
      case "IDAT":
        this.decodeIDAT(e);
        break;
      case "IEND":
        this._end = true;
        break;
      case "tRNS":
        this.decodetRNS(e);
        break;
      case "iCCP":
        this.decodeiCCP(e);
        break;
      case textChunkType:
        decodetEXt(this._png.text, this, e);
        break;
      case "pHYs":
        this.decodepHYs();
        break;
      default:
        this.skip(e);
        break;
    }
    if (this.offset - offset !== e) throw new Error(`Length mismatch while decoding chunk ${t}`);
    if (this._checkCrc) {
      checkCrc(this, e + 4, t);
    } else {
      this.skip(4);
    }
  }
  decodeApngChunk(e, t) {
    let offset = this.offset;
    switch ((t !== "fdAT" && t !== "IDAT" && this._writingDataChunks && this.pushDataToFrame(), t)) {
      case "acTL":
        this.decodeACTL();
        break;
      case "fcTL":
        this.decodeFCTL();
        break;
      case "fdAT":
        this.decodeFDAT(e);
        break;
      default:
        this.decodeChunk(e, t);
        this.offset = offset + e;
        break;
    }
    if (this.offset - offset !== e) throw new Error(`Length mismatch while decoding chunk ${t}`);
    if (this._checkCrc) {
      checkCrc(this, e + 4, t);
    } else {
      this.skip(4);
    }
  }
  decodeIHDR() {
    let png = this._png;
    png.width = this.readUint32();
    png.height = this.readUint32();
    png.depth = checkBitDepth(this.readUint8());
    let t = this.readUint8();
    this._colorType = t;
    let r;
    switch (t) {
      case ColorType.GREYSCALE:
        r = 1;
        break;
      case ColorType.TRUECOLOUR:
        r = 3;
        break;
      case ColorType.INDEXED_COLOUR:
        r = 1;
        break;
      case ColorType.GREYSCALE_ALPHA:
        r = 2;
        break;
      case ColorType.TRUECOLOUR_ALPHA:
        r = 4;
        break;
      case ColorType.UNKNOWN:
      default:
        throw new Error(`Unknown color type: ${t}`);
    }
    this._png.channels = r;
    this._compressionMethod = this.readUint8();
    if (this._compressionMethod !== CompressionMethod.DEFLATE)
      throw new Error(`Unsupported compression method: ${this._compressionMethod}`);
    this._filterMethod = this.readUint8();
    this._interlaceMethod = this.readUint8();
  }
  decodeACTL() {
    this._numberOfFrames = this.readUint32();
    this._numberOfPlays = this.readUint32();
    this._isAnimated = true;
  }
  decodeFCTL() {
    let e = {
      sequenceNumber: this.readUint32(),
      width: this.readUint32(),
      height: this.readUint32(),
      xOffset: this.readUint32(),
      yOffset: this.readUint32(),
      delayNumber: this.readUint16(),
      delayDenominator: this.readUint16(),
      disposeOp: this.readUint8(),
      blendOp: this.readUint8(),
      data: new Uint8Array(0),
    };
    this._frames.push(e);
  }
  decodePLTE(e) {
    if (e % 3 !== 0) throw new RangeError(`PLTE field length must be a multiple of 3. Got ${e}`);
    let t = e / 3;
    this._hasPalette = true;
    let r = [];
    this._palette = r;
    for (let i = 0; i < t; i++) r.push([this.readUint8(), this.readUint8(), this.readUint8()]);
  }
  decodeIDAT(e) {
    this._writingDataChunks = true;
    let t = e;
    let r = this.offset + this.byteOffset;
    this._inflator.push(new Uint8Array(this.buffer, r, t));
    if (this._inflator.err) throw new Error(`Error while decompressing the data: ${this._inflator.err}`);
    this.skip(e);
  }
  decodeFDAT(e) {
    this._writingDataChunks = true;
    let t = e;
    let r = this.offset + this.byteOffset;
    r += 4;
    t -= 4;
    this._inflator.push(new Uint8Array(this.buffer, r, t));
    if (this._inflator.err) throw new Error(`Error while decompressing the data: ${this._inflator.err}`);
    this.skip(e);
  }
  decodetRNS(e) {
    switch (this._colorType) {
      case ColorType.GREYSCALE:
      case ColorType.TRUECOLOUR: {
        if (e % 2 !== 0) throw new RangeError(`tRNS chunk length must be a multiple of 2. Got ${e}`);
        if (e / 2 > this._png.width * this._png.height)
          throw new Error(
            `tRNS chunk contains more alpha values than there are pixels (${e / 2} vs ${this._png.width * this._png.height})`,
          );
        this._hasTransparency = true;
        this._transparency = new Uint16Array(e / 2);
        for (let i = 0; i < e / 2; i++) this._transparency[i] = this.readUint16();
        break;
      }
      case ColorType.INDEXED_COLOUR: {
        if (e > this._palette.length)
          throw new Error(
            `tRNS chunk contains more alpha values than there are palette colors (${e} vs ${this._palette.length})`,
          );
        let t = 0;
        for (; t < e; t++) {
          let r = this.readByte();
          this._palette[t].push(r);
        }
        for (; t < this._palette.length; t++) this._palette[t].push(255);
        break;
      }
      case ColorType.UNKNOWN:
      case ColorType.GREYSCALE_ALPHA:
      case ColorType.TRUECOLOUR_ALPHA:
      default:
        throw new Error(`tRNS chunk is not supported for color type ${this._colorType}`);
    }
  }
  decodeiCCP(e) {
    let t = readKeyword(this);
    let r = this.readUint8();
    if (r !== CompressionMethod.DEFLATE) throw new Error(`Unsupported iCCP compression method: ${r}`);
    let a = this.readBytes(e - t.length - 2);
    this._png.iccEmbeddedProfile = { name: t, profile: pngPakoInflate(a) };
  }
  decodepHYs() {
    let e = this.readUint32();
    let t = this.readUint32();
    let r = this.readByte();
    this._png.resolution = { x: e, y: t, unit: r };
  }
  decodeApngImage() {
    this._apng.width = this._png.width;
    this._apng.height = this._png.height;
    this._apng.channels = this._png.channels;
    this._apng.depth = this._png.depth;
    this._apng.numberOfFrames = this._numberOfFrames;
    this._apng.numberOfPlays = this._numberOfPlays;
    this._apng.text = this._png.text;
    this._apng.resolution = this._png.resolution;
    for (let i = 0; i < this._numberOfFrames; i++) {
      let t = {
        sequenceNumber: this._frames[i].sequenceNumber,
        delayNumber: this._frames[i].delayNumber,
        delayDenominator: this._frames[i].delayDenominator,
        data:
          this._apng.depth === 8
            ? new Uint8Array(this._apng.width * this._apng.height * this._apng.channels)
            : new Uint16Array(this._apng.width * this._apng.height * this._apng.channels),
      };
      let r = this._frames.at(i);
      if (r) {
        r.data = decodeInterlaceNull({
          data: r.data,
          width: r.width,
          height: r.height,
          channels: this._apng.channels,
          depth: this._apng.depth,
        });
        if (this._hasPalette) {
          this._apng.palette = this._palette;
        }
        if (this._hasTransparency) {
          this._apng.transparency = this._transparency;
        }
        if (
          i === 0 ||
          (r.xOffset === 0 && r.yOffset === 0 && r.width === this._png.width && r.height === this._png.height)
        )
          t.data = r.data;
        else {
          let a = this._apng.frames.at(i - 1);
          this.disposeFrame(r, a, t);
          this.addFrameDataToCanvas(t, r);
        }
        this._apng.frames.push(t);
      }
    }
    return this._apng;
  }
  disposeFrame(e, t, r) {
    switch (e.disposeOp) {
      case DisposeOpType.NONE:
        break;
      case DisposeOpType.BACKGROUND:
        for (let i = 0; i < this._png.height; i++)
          for (let j = 0; j < this._png.width; j++) {
            let o = (i * e.width + j) * this._png.channels;
            for (let k = 0; k < this._png.channels; k++) r.data[o + k] = 0;
          }
        break;
      case DisposeOpType.PREVIOUS:
        r.data.set(t.data);
        break;
      default:
        throw new Error("Unknown disposeOp");
    }
  }
  addFrameDataToCanvas(e, t) {
    let r = 1 << this._png.depth;
    let a = __name((s, o) => {
      let d = ((s + t.yOffset) * this._png.width + t.xOffset + o) * this._png.channels;
      let c = (s * t.width + o) * this._png.channels;
      return { index: d, frameIndex: c };
    }, "calculatePixelIndices");
    switch (t.blendOp) {
      case BlendOpType.SOURCE:
        for (let i = 0; i < t.height; i++)
          for (let j = 0; j < t.width; j++) {
            let { index: d, frameIndex: c } = a(i, j);
            for (let k = 0; k < this._png.channels; k++) e.data[d + k] = t.data[c + k];
          }
        break;
      case BlendOpType.OVER:
        for (let i = 0; i < t.height; i++)
          for (let j = 0; j < t.width; j++) {
            let { index: d, frameIndex: c } = a(i, j);
            for (let k = 0; k < this._png.channels; k++) {
              let l = t.data[c + this._png.channels - 1] / r;
              let b = k % (this._png.channels - 1) === 0 ? 1 : t.data[c + k];
              let _ = Math.floor(l * b + (1 - l) * e.data[d + k]);
              e.data[d + k] += _;
            }
          }
        break;
      default:
        throw new Error("Unknown blendOp");
    }
  }
  decodeImage() {
    if (this._inflator.err) throw new Error(`Error while decompressing the data: ${this._inflator.err}`);
    let e = this._isAnimated ? (this._frames?.at(0)).data : this._inflator.result;
    if (this._filterMethod !== FilterMethod.ADAPTIVE)
      throw new Error(`Filter method ${this._filterMethod} not supported`);
    if (this._interlaceMethod === InterlaceMethod.NO_INTERLACE)
      this._png.data = decodeInterlaceNull({
        data: e,
        width: this._png.width,
        height: this._png.height,
        channels: this._png.channels,
        depth: this._png.depth,
      });
    else if (this._interlaceMethod === InterlaceMethod.ADAM7)
      this._png.data = decodeInterlaceAdam7({
        data: e,
        width: this._png.width,
        height: this._png.height,
        channels: this._png.channels,
        depth: this._png.depth,
      });
    else throw new Error(`Interlace method ${this._interlaceMethod} not supported`);
    if (this._hasPalette) {
      this._png.palette = this._palette;
    }
    if (this._hasTransparency) {
      this._png.transparency = this._transparency;
    }
  }
  pushDataToFrame() {
    let result = this._inflator.result;
    let t = this._frames.at(-1);
    if (t) {
      t.data = result;
    } else {
      this._frames.push({
        sequenceNumber: 0,
        width: this._png.width,
        height: this._png.height,
        xOffset: 0,
        yOffset: 0,
        delayNumber: 0,
        delayDenominator: 0,
        disposeOp: DisposeOpType.NONE,
        blendOp: BlendOpType.SOURCE,
        data: result,
      });
    }
    this._inflator = new PngPakoInflate();
    this._writingDataChunks = false;
  }
};
