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
  constructor(data, options = {}) {
    super(data);
    let { checkCrc: shouldCheckCrc = false } = options;
    this._checkCrc = shouldCheckCrc;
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
      let length = this.readUint32();
      let type = this.readChars(4);
      this.decodeChunk(length, type);
    }
    this.decodeImage();
    return this._png;
  }
  decodeApng() {
    for (checkSignature(this); !this._end;) {
      let length = this.readUint32();
      let type = this.readChars(4);
      this.decodeApngChunk(length, type);
    }
    this.decodeApngImage();
    return this._apng;
  }
  decodeChunk(length, type) {
    let offset = this.offset;
    switch (type) {
      case "IHDR":
        this.decodeIHDR();
        break;
      case "PLTE":
        this.decodePLTE(length);
        break;
      case "IDAT":
        this.decodeIDAT(length);
        break;
      case "IEND":
        this._end = true;
        break;
      case "tRNS":
        this.decodetRNS(length);
        break;
      case "iCCP":
        this.decodeiCCP(length);
        break;
      case textChunkType:
        decodetEXt(this._png.text, this, length);
        break;
      case "pHYs":
        this.decodepHYs();
        break;
      default:
        this.skip(length);
        break;
    }
    if (this.offset - offset !== length) throw new Error(`Length mismatch while decoding chunk ${type}`);
    if (this._checkCrc) {
      checkCrc(this, length + 4, type);
    } else {
      this.skip(4);
    }
  }
  decodeApngChunk(length, type) {
    let offset = this.offset;
    switch ((type !== "fdAT" && type !== "IDAT" && this._writingDataChunks && this.pushDataToFrame(), type)) {
      case "acTL":
        this.decodeACTL();
        break;
      case "fcTL":
        this.decodeFCTL();
        break;
      case "fdAT":
        this.decodeFDAT(length);
        break;
      default:
        this.decodeChunk(length, type);
        this.offset = offset + length;
        break;
    }
    if (this.offset - offset !== length) throw new Error(`Length mismatch while decoding chunk ${type}`);
    if (this._checkCrc) {
      checkCrc(this, length + 4, type);
    } else {
      this.skip(4);
    }
  }
  decodeIHDR() {
    let png = this._png;
    png.width = this.readUint32();
    png.height = this.readUint32();
    png.depth = checkBitDepth(this.readUint8());
    let colorType = this.readUint8();
    this._colorType = colorType;
    let channels;
    switch (colorType) {
      case ColorType.GREYSCALE:
        channels = 1;
        break;
      case ColorType.TRUECOLOUR:
        channels = 3;
        break;
      case ColorType.INDEXED_COLOUR:
        channels = 1;
        break;
      case ColorType.GREYSCALE_ALPHA:
        channels = 2;
        break;
      case ColorType.TRUECOLOUR_ALPHA:
        channels = 4;
        break;
      case ColorType.UNKNOWN:
      default:
        throw new Error(`Unknown color type: ${colorType}`);
    }
    this._png.channels = channels;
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
    let frame = {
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
    this._frames.push(frame);
  }
  decodePLTE(length) {
    if (length % 3 !== 0) throw new RangeError(`PLTE field length must be a multiple of 3. Got ${length}`);
    let colorCount = length / 3;
    this._hasPalette = true;
    let palette = [];
    this._palette = palette;
    for (let i = 0; i < colorCount; i++) palette.push([this.readUint8(), this.readUint8(), this.readUint8()]);
  }
  decodeIDAT(length) {
    this._writingDataChunks = true;
    let dataLength = length;
    let dataOffset = this.offset + this.byteOffset;
    this._inflator.push(new Uint8Array(this.buffer, dataOffset, dataLength));
    if (this._inflator.err) throw new Error(`Error while decompressing the data: ${this._inflator.err}`);
    this.skip(length);
  }
  decodeFDAT(length) {
    this._writingDataChunks = true;
    let dataLength = length;
    let dataOffset = this.offset + this.byteOffset;
    dataOffset += 4;
    dataLength -= 4;
    this._inflator.push(new Uint8Array(this.buffer, dataOffset, dataLength));
    if (this._inflator.err) throw new Error(`Error while decompressing the data: ${this._inflator.err}`);
    this.skip(length);
  }
  decodetRNS(length) {
    switch (this._colorType) {
      case ColorType.GREYSCALE:
      case ColorType.TRUECOLOUR: {
        if (length % 2 !== 0) throw new RangeError(`tRNS chunk length must be a multiple of 2. Got ${length}`);
        if (length / 2 > this._png.width * this._png.height)
          throw new Error(
            `tRNS chunk contains more alpha values than there are pixels (${length / 2} vs ${this._png.width * this._png.height})`,
          );
        this._hasTransparency = true;
        this._transparency = new Uint16Array(length / 2);
        for (let i = 0; i < length / 2; i++) this._transparency[i] = this.readUint16();
        break;
      }
      case ColorType.INDEXED_COLOUR: {
        if (length > this._palette.length)
          throw new Error(
            `tRNS chunk contains more alpha values than there are palette colors (${length} vs ${this._palette.length})`,
          );
        let index = 0;
        for (; index < length; index++) {
          let alpha = this.readByte();
          this._palette[index].push(alpha);
        }
        for (; index < this._palette.length; index++) this._palette[index].push(255);
        break;
      }
      case ColorType.UNKNOWN:
      case ColorType.GREYSCALE_ALPHA:
      case ColorType.TRUECOLOUR_ALPHA:
      default:
        throw new Error(`tRNS chunk is not supported for color type ${this._colorType}`);
    }
  }
  decodeiCCP(length) {
    let name = readKeyword(this);
    let compressionMethod = this.readUint8();
    if (compressionMethod !== CompressionMethod.DEFLATE)
      throw new Error(`Unsupported iCCP compression method: ${compressionMethod}`);
    let compressedProfile = this.readBytes(length - name.length - 2);
    this._png.iccEmbeddedProfile = { name, profile: pngPakoInflate(compressedProfile) };
  }
  decodepHYs() {
    let x = this.readUint32();
    let y = this.readUint32();
    let unit = this.readByte();
    this._png.resolution = { x, y, unit };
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
      let apngFrame = {
        sequenceNumber: this._frames[i].sequenceNumber,
        delayNumber: this._frames[i].delayNumber,
        delayDenominator: this._frames[i].delayDenominator,
        data:
          this._apng.depth === 8
            ? new Uint8Array(this._apng.width * this._apng.height * this._apng.channels)
            : new Uint16Array(this._apng.width * this._apng.height * this._apng.channels),
      };
      let sourceFrame = this._frames.at(i);
      if (sourceFrame) {
        sourceFrame.data = decodeInterlaceNull({
          data: sourceFrame.data,
          width: sourceFrame.width,
          height: sourceFrame.height,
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
          (sourceFrame.xOffset === 0 &&
            sourceFrame.yOffset === 0 &&
            sourceFrame.width === this._png.width &&
            sourceFrame.height === this._png.height)
        )
          apngFrame.data = sourceFrame.data;
        else {
          let previousFrame = this._apng.frames.at(i - 1);
          this.disposeFrame(sourceFrame, previousFrame, apngFrame);
          this.addFrameDataToCanvas(apngFrame, sourceFrame);
        }
        this._apng.frames.push(apngFrame);
      }
    }
    return this._apng;
  }
  disposeFrame(frame, previousFrame, canvasFrame) {
    switch (frame.disposeOp) {
      case DisposeOpType.NONE:
        break;
      case DisposeOpType.BACKGROUND:
        for (let i = 0; i < this._png.height; i++)
          for (let j = 0; j < this._png.width; j++) {
            let offset = (i * frame.width + j) * this._png.channels;
            for (let k = 0; k < this._png.channels; k++) canvasFrame.data[offset + k] = 0;
          }
        break;
      case DisposeOpType.PREVIOUS:
        canvasFrame.data.set(previousFrame.data);
        break;
      default:
        throw new Error("Unknown disposeOp");
    }
  }
  addFrameDataToCanvas(canvasFrame, frame) {
    let maxAlpha = 1 << this._png.depth;
    let calculatePixelIndices = __name((row, column) => {
      let canvasIndex = ((row + frame.yOffset) * this._png.width + frame.xOffset + column) * this._png.channels;
      let frameDataIndex = (row * frame.width + column) * this._png.channels;
      return { index: canvasIndex, frameIndex: frameDataIndex };
    }, "calculatePixelIndices");
    switch (frame.blendOp) {
      case BlendOpType.SOURCE:
        for (let i = 0; i < frame.height; i++)
          for (let j = 0; j < frame.width; j++) {
            let { index: canvasIndex, frameIndex: frameDataIndex } = calculatePixelIndices(i, j);
            for (let k = 0; k < this._png.channels; k++)
              canvasFrame.data[canvasIndex + k] = frame.data[frameDataIndex + k];
          }
        break;
      case BlendOpType.OVER:
        for (let i = 0; i < frame.height; i++)
          for (let j = 0; j < frame.width; j++) {
            let { index: canvasIndex, frameIndex: frameDataIndex } = calculatePixelIndices(i, j);
            for (let k = 0; k < this._png.channels; k++) {
              let alpha = frame.data[frameDataIndex + this._png.channels - 1] / maxAlpha;
              let sourceChannel = k % (this._png.channels - 1) === 0 ? 1 : frame.data[frameDataIndex + k];
              let blended = Math.floor(alpha * sourceChannel + (1 - alpha) * canvasFrame.data[canvasIndex + k]);
              canvasFrame.data[canvasIndex + k] += blended;
            }
          }
        break;
      default:
        throw new Error("Unknown blendOp");
    }
  }
  decodeImage() {
    if (this._inflator.err) throw new Error(`Error while decompressing the data: ${this._inflator.err}`);
    let imageData = this._isAnimated ? (this._frames?.at(0)).data : this._inflator.result;
    if (this._filterMethod !== FilterMethod.ADAPTIVE)
      throw new Error(`Filter method ${this._filterMethod} not supported`);
    if (this._interlaceMethod === InterlaceMethod.NO_INTERLACE)
      this._png.data = decodeInterlaceNull({
        data: imageData,
        width: this._png.width,
        height: this._png.height,
        channels: this._png.channels,
        depth: this._png.depth,
      });
    else if (this._interlaceMethod === InterlaceMethod.ADAM7)
      this._png.data = decodeInterlaceAdam7({
        data: imageData,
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
    let frame = this._frames.at(-1);
    if (frame) {
      frame.data = result;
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
