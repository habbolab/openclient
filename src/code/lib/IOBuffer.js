var defaultByteLength = 1024 * 8;
var hostBigEndian = (() => {
  let uint8Array = new Uint8Array(4);
  let uint32Array = new Uint32Array(uint8Array.buffer);
  return !((uint32Array[0] = 1) & uint8Array[0]);
})();
var typedArrays = {
  int8: globalThis.Int8Array,
  uint8: globalThis.Uint8Array,
  int16: globalThis.Int16Array,
  uint16: globalThis.Uint16Array,
  int32: globalThis.Int32Array,
  uint32: globalThis.Uint32Array,
  uint64: globalThis.BigUint64Array,
  int64: globalThis.BigInt64Array,
  float32: globalThis.Float32Array,
  float64: globalThis.Float64Array,
};
var IOBuffer = class IOBuffer {
  static {
    __name(this, "IOBuffer");
  }
  buffer;
  byteLength;
  byteOffset;
  length;
  offset;
  lastWrittenByte;
  littleEndian;
  _data;
  _mark;
  _marks;
  constructor(buffer = defaultByteLength, options = {}) {
    let wrapsExisting = false;
    if (typeof buffer == "number") {
      buffer = new ArrayBuffer(buffer);
    } else {
      wrapsExisting = true;
      this.lastWrittenByte = buffer.byteLength;
    }
    let offset = options.offset ? options.offset >>> 0 : 0;
    let length = buffer.byteLength - offset;
    let byteOffset = offset;
    if (ArrayBuffer.isView(buffer) || buffer instanceof IOBuffer) {
      if (buffer.byteLength !== buffer.buffer.byteLength) {
        byteOffset = buffer.byteOffset + offset;
      }
      buffer = buffer.buffer;
    }
    if (wrapsExisting) {
      this.lastWrittenByte = length;
    } else {
      this.lastWrittenByte = 0;
    }
    this.buffer = buffer;
    this.length = length;
    this.byteLength = length;
    this.byteOffset = byteOffset;
    this.offset = 0;
    this.littleEndian = true;
    this._data = new DataView(this.buffer, byteOffset, length);
    this._mark = 0;
    this._marks = [];
  }
  available(byteCount = 1) {
    return this.offset + byteCount <= this.length;
  }
  isLittleEndian() {
    return this.littleEndian;
  }
  setLittleEndian() {
    this.littleEndian = true;
    return this;
  }
  isBigEndian() {
    return !this.littleEndian;
  }
  setBigEndian() {
    this.littleEndian = false;
    return this;
  }
  skip(byteCount = 1) {
    this.offset += byteCount;
    return this;
  }
  back(byteCount = 1) {
    this.offset -= byteCount;
    return this;
  }
  seek(offset) {
    this.offset = offset;
    return this;
  }
  mark() {
    this._mark = this.offset;
    return this;
  }
  reset() {
    this.offset = this._mark;
    return this;
  }
  pushMark() {
    this._marks.push(this.offset);
    return this;
  }
  popMark() {
    let mark = this._marks.pop();
    if (mark === void 0) throw new Error("Mark stack empty");
    this.seek(mark);
    return this;
  }
  rewind() {
    this.offset = 0;
    return this;
  }
  ensureAvailable(byteCount = 1) {
    if (!this.available(byteCount)) {
      let newLength = (this.offset + byteCount) * 2;
      let uint8Array = new Uint8Array(newLength);
      uint8Array.set(new Uint8Array(this.buffer));
      this.buffer = uint8Array.buffer;
      this.length = newLength;
      this.byteLength = newLength;
      this._data = new DataView(this.buffer);
    }
    return this;
  }
  readBoolean() {
    return this.readUint8() !== 0;
  }
  readInt8() {
    return this._data.getInt8(this.offset++);
  }
  readUint8() {
    return this._data.getUint8(this.offset++);
  }
  readByte() {
    return this.readUint8();
  }
  readBytes(count = 1) {
    return this.readArray(count, "uint8");
  }
  readArray(count, type) {
    let byteSize = typedArrays[type].BYTES_PER_ELEMENT * count;
    let start = this.byteOffset + this.offset;
    let slice = this.buffer.slice(start, start + byteSize);
    if (this.littleEndian === hostBigEndian && type !== "uint8" && type !== "int8") {
      let uint8Array = new Uint8Array(this.buffer.slice(start, start + byteSize));
      uint8Array.reverse();
      let reversed = new typedArrays[type](uint8Array.buffer);
      this.offset += byteSize;
      reversed.reverse();
      return reversed;
    }
    let array = new typedArrays[type](slice);
    this.offset += byteSize;
    return array;
  }
  readInt16() {
    let int16 = this._data.getInt16(this.offset, this.littleEndian);
    this.offset += 2;
    return int16;
  }
  readUint16() {
    let uint16 = this._data.getUint16(this.offset, this.littleEndian);
    this.offset += 2;
    return uint16;
  }
  readInt32() {
    let int32 = this._data.getInt32(this.offset, this.littleEndian);
    this.offset += 4;
    return int32;
  }
  readUint32() {
    let uint32 = this._data.getUint32(this.offset, this.littleEndian);
    this.offset += 4;
    return uint32;
  }
  readFloat32() {
    let float32 = this._data.getFloat32(this.offset, this.littleEndian);
    this.offset += 4;
    return float32;
  }
  readFloat64() {
    let float64 = this._data.getFloat64(this.offset, this.littleEndian);
    this.offset += 8;
    return float64;
  }
  readBigInt64() {
    let bigInt64 = this._data.getBigInt64(this.offset, this.littleEndian);
    this.offset += 8;
    return bigInt64;
  }
  readBigUint64() {
    let bigUint64 = this._data.getBigUint64(this.offset, this.littleEndian);
    this.offset += 8;
    return bigUint64;
  }
  readChar() {
    return String.fromCharCode(this.readInt8());
  }
  readChars(count = 1) {
    let chars = "";
    for (let i = 0; i < count; i++) chars += this.readChar();
    return chars;
  }
  readUtf8(count = 1) {
    return decode(this.readBytes(count));
  }
  decodeText(count = 1, encoding = "utf8") {
    return decode(this.readBytes(count), encoding);
  }
  writeBoolean(value) {
    this.writeUint8(value ? 255 : 0);
    return this;
  }
  writeInt8(value) {
    this.ensureAvailable(1);
    this._data.setInt8(this.offset++, value);
    this._updateLastWrittenByte();
    return this;
  }
  writeUint8(value) {
    this.ensureAvailable(1);
    this._data.setUint8(this.offset++, value);
    this._updateLastWrittenByte();
    return this;
  }
  writeByte(value) {
    return this.writeUint8(value);
  }
  writeBytes(bytes) {
    this.ensureAvailable(bytes.length);
    for (let i = 0; i < bytes.length; i++) this._data.setUint8(this.offset++, bytes[i]);
    this._updateLastWrittenByte();
    return this;
  }
  writeInt16(value) {
    this.ensureAvailable(2);
    this._data.setInt16(this.offset, value, this.littleEndian);
    this.offset += 2;
    this._updateLastWrittenByte();
    return this;
  }
  writeUint16(value) {
    this.ensureAvailable(2);
    this._data.setUint16(this.offset, value, this.littleEndian);
    this.offset += 2;
    this._updateLastWrittenByte();
    return this;
  }
  writeInt32(value) {
    this.ensureAvailable(4);
    this._data.setInt32(this.offset, value, this.littleEndian);
    this.offset += 4;
    this._updateLastWrittenByte();
    return this;
  }
  writeUint32(value) {
    this.ensureAvailable(4);
    this._data.setUint32(this.offset, value, this.littleEndian);
    this.offset += 4;
    this._updateLastWrittenByte();
    return this;
  }
  writeFloat32(value) {
    this.ensureAvailable(4);
    this._data.setFloat32(this.offset, value, this.littleEndian);
    this.offset += 4;
    this._updateLastWrittenByte();
    return this;
  }
  writeFloat64(value) {
    this.ensureAvailable(8);
    this._data.setFloat64(this.offset, value, this.littleEndian);
    this.offset += 8;
    this._updateLastWrittenByte();
    return this;
  }
  writeBigInt64(value) {
    this.ensureAvailable(8);
    this._data.setBigInt64(this.offset, value, this.littleEndian);
    this.offset += 8;
    this._updateLastWrittenByte();
    return this;
  }
  writeBigUint64(value) {
    this.ensureAvailable(8);
    this._data.setBigUint64(this.offset, value, this.littleEndian);
    this.offset += 8;
    this._updateLastWrittenByte();
    return this;
  }
  writeChar(char) {
    return this.writeUint8(char.charCodeAt(0));
  }
  writeChars(chars) {
    for (let i = 0; i < chars.length; i++) this.writeUint8(chars.charCodeAt(i));
    return this;
  }
  writeUtf8(text) {
    return this.writeBytes(encode(text));
  }
  toArray() {
    return new Uint8Array(this.buffer, this.byteOffset, this.lastWrittenByte);
  }
  getWrittenByteLength() {
    return this.lastWrittenByte - this.byteOffset;
  }
  _updateLastWrittenByte() {
    if (this.offset > this.lastWrittenByte) {
      this.lastWrittenByte = this.offset;
    }
  }
};
