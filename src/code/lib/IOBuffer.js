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
  constructor(buffer = defaultByteLength, t = {}) {
    let r = false;
    if (typeof buffer == "number") {
      buffer = new ArrayBuffer(buffer);
    } else {
      r = true;
      this.lastWrittenByte = buffer.byteLength;
    }
    let a = t.offset ? t.offset >>> 0 : 0;
    let s = buffer.byteLength - a;
    let o = a;
    if (ArrayBuffer.isView(buffer) || buffer instanceof IOBuffer) {
      if (buffer.byteLength !== buffer.buffer.byteLength) {
        o = buffer.byteOffset + a;
      }
      buffer = buffer.buffer;
    }
    if (r) {
      this.lastWrittenByte = s;
    } else {
      this.lastWrittenByte = 0;
    }
    this.buffer = buffer;
    this.length = s;
    this.byteLength = s;
    this.byteOffset = o;
    this.offset = 0;
    this.littleEndian = true;
    this._data = new DataView(this.buffer, o, s);
    this._mark = 0;
    this._marks = [];
  }
  available(e = 1) {
    return this.offset + e <= this.length;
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
  skip(e = 1) {
    this.offset += e;
    return this;
  }
  back(e = 1) {
    this.offset -= e;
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
    let e = this._marks.pop();
    if (e === void 0) throw new Error("Mark stack empty");
    this.seek(e);
    return this;
  }
  rewind() {
    this.offset = 0;
    return this;
  }
  ensureAvailable(e = 1) {
    if (!this.available(e)) {
      let r = (this.offset + e) * 2;
      let uint8Array = new Uint8Array(r);
      uint8Array.set(new Uint8Array(this.buffer));
      this.buffer = uint8Array.buffer;
      this.length = r;
      this.byteLength = r;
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
  readBytes(e = 1) {
    return this.readArray(e, "uint8");
  }
  readArray(e, t) {
    let r = typedArrays[t].BYTES_PER_ELEMENT * e;
    let a = this.byteOffset + this.offset;
    let s = this.buffer.slice(a, a + r);
    if (this.littleEndian === hostBigEndian && t !== "uint8" && t !== "int8") {
      let uint8Array = new Uint8Array(this.buffer.slice(a, a + r));
      uint8Array.reverse();
      let c = new typedArrays[t](uint8Array.buffer);
      this.offset += r;
      c.reverse();
      return c;
    }
    let o = new typedArrays[t](s);
    this.offset += r;
    return o;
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
  readChars(e = 1) {
    let t = "";
    for (let i = 0; i < e; i++) t += this.readChar();
    return t;
  }
  readUtf8(e = 1) {
    return decode(this.readBytes(e));
  }
  decodeText(e = 1, t = "utf8") {
    return decode(this.readBytes(e), t);
  }
  writeBoolean(e) {
    this.writeUint8(e ? 255 : 0);
    return this;
  }
  writeInt8(e) {
    this.ensureAvailable(1);
    this._data.setInt8(this.offset++, e);
    this._updateLastWrittenByte();
    return this;
  }
  writeUint8(e) {
    this.ensureAvailable(1);
    this._data.setUint8(this.offset++, e);
    this._updateLastWrittenByte();
    return this;
  }
  writeByte(e) {
    return this.writeUint8(e);
  }
  writeBytes(e) {
    this.ensureAvailable(e.length);
    for (let i = 0; i < e.length; i++) this._data.setUint8(this.offset++, e[i]);
    this._updateLastWrittenByte();
    return this;
  }
  writeInt16(e) {
    this.ensureAvailable(2);
    this._data.setInt16(this.offset, e, this.littleEndian);
    this.offset += 2;
    this._updateLastWrittenByte();
    return this;
  }
  writeUint16(e) {
    this.ensureAvailable(2);
    this._data.setUint16(this.offset, e, this.littleEndian);
    this.offset += 2;
    this._updateLastWrittenByte();
    return this;
  }
  writeInt32(e) {
    this.ensureAvailable(4);
    this._data.setInt32(this.offset, e, this.littleEndian);
    this.offset += 4;
    this._updateLastWrittenByte();
    return this;
  }
  writeUint32(e) {
    this.ensureAvailable(4);
    this._data.setUint32(this.offset, e, this.littleEndian);
    this.offset += 4;
    this._updateLastWrittenByte();
    return this;
  }
  writeFloat32(e) {
    this.ensureAvailable(4);
    this._data.setFloat32(this.offset, e, this.littleEndian);
    this.offset += 4;
    this._updateLastWrittenByte();
    return this;
  }
  writeFloat64(e) {
    this.ensureAvailable(8);
    this._data.setFloat64(this.offset, e, this.littleEndian);
    this.offset += 8;
    this._updateLastWrittenByte();
    return this;
  }
  writeBigInt64(e) {
    this.ensureAvailable(8);
    this._data.setBigInt64(this.offset, e, this.littleEndian);
    this.offset += 8;
    this._updateLastWrittenByte();
    return this;
  }
  writeBigUint64(e) {
    this.ensureAvailable(8);
    this._data.setBigUint64(this.offset, e, this.littleEndian);
    this.offset += 8;
    this._updateLastWrittenByte();
    return this;
  }
  writeChar(e) {
    return this.writeUint8(e.charCodeAt(0));
  }
  writeChars(e) {
    for (let i = 0; i < e.length; i++) this.writeUint8(e.charCodeAt(i));
    return this;
  }
  writeUtf8(e) {
    return this.writeBytes(encode(e));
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
