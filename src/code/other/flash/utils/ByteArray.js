var ByteArray = class ByteArray {
  static {
    __name(this, "ByteArray");
  }
  _bytes;
  _length;
  _view = null;
  position = 0;
  endian = "bigEndian";
  objectEncoding = 0;
  constructor(e) {
    this._bytes = new Uint8Array(0);
    this._length = 0;
    if (e == null) return;
    if (e instanceof Uint8Array) {
      this._bytes = e.slice();
      this._length = e.length;
      return;
    }
    if (isByteTypedArray(e)) {
      let uint8Array = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
      this._bytes = uint8Array.slice();
      this._length = uint8Array.length;
      return;
    }
    if (isArrayLike(e)) {
      let r = toNonNegativeInt(Number(e.length ?? 0));
      let uint8Array = new Uint8Array(r);
      for (let i = 0; i < r; i++) uint8Array[i] = clampByte(Number(e[i] ?? 0));
      this._bytes = uint8Array;
      this._length = uint8Array.length;
      return;
    }
    let t = Array.from(e, (r) => clampByte(Number(r)));
    this._bytes = Uint8Array.from(t);
    this._length = this._bytes.length;
  }
  static fromBytesCopy(e) {
    return ByteArray.createFromBytes(e, true);
  }
  static wrapBytes(e) {
    return ByteArray.createFromBytes(e, false);
  }
  static fromUTF8String(e) {
    return ByteArray.createFromBytes(utf8Encoder.encode(e), false);
  }
  get length() {
    return this._length;
  }
  set length(e) {
    let t = toNonNegativeInt(e);
    if (t > this._length) {
      this.ensureCapacity(t);
      this._bytes.fill(0, this._length, t);
    }
    this._length = t;
    if (this.position > t) {
      this.position = t;
    }
  }
  get bytesAvailable() {
    return Math.max(0, this.length - this.position);
  }
  [Symbol.iterator]() {
    return this.getBytesView()[Symbol.iterator]();
  }
  push(...e) {
    let length = this._length;
    let length2 = e.length;
    if (length2 === 0) return this._length;
    this.ensureCapacity(length + length2);
    for (let i = 0; i < length2; i++) this._bytes[length + i] = clampByte(e[i] ?? 0);
    this._length = length + length2;
    return this._length;
  }
  clear() {
    this._bytes = new Uint8Array(0);
    this._length = 0;
    this._view = null;
    this.position = 0;
  }
  toUint8Array() {
    return this._bytes.slice(0, this._length);
  }
  clone() {
    return ByteArray.createFromBytes(this.getBytesView(), true);
  }
  readByte() {
    return (this.readUnsignedByte() << 24) >> 24;
  }
  readUnsignedByte() {
    let e = this._bytes[this.position] ?? 0;
    this.position += 1;
    return e;
  }
  readBoolean() {
    return this.readUnsignedByte() !== 0;
  }
  readShort() {
    return this.getDataView().getInt16(this.resolveReadOffset(2), isLittleEndian(this.endian));
  }
  readUnsignedShort() {
    return this.getDataView().getUint16(this.resolveReadOffset(2), isLittleEndian(this.endian));
  }
  readUnsignedInt() {
    return this.getDataView().getUint32(this.resolveReadOffset(4), isLittleEndian(this.endian));
  }
  readInt() {
    return this.getDataView().getInt32(this.resolveReadOffset(4), isLittleEndian(this.endian));
  }
  readFloat() {
    return this.getDataView().getFloat32(this.resolveReadOffset(4), isLittleEndian(this.endian));
  }
  readDouble() {
    return this.getDataView().getFloat64(this.resolveReadOffset(8), isLittleEndian(this.endian));
  }
  readUTF() {
    return this.readUTFBytes(this.readShort() & 65535);
  }
  readUTFBytes(e = this.bytesAvailable) {
    return utf8Decoder.decode(this.readBytesView(clampToRange(e, this.bytesAvailable)));
  }
  readMultiByte(e, t) {
    let r = this.readBytesView(clampToRange(e, this.bytesAvailable));
    let a = t.toLowerCase().replaceAll("-", "_");
    return a === "shift_jis" || a === "sjis" ? ShiftJisCodec.decode(r) : utf8Decoder.decode(r);
  }
  readObject() {
    let e = this.readUTF();
    return e.length === 0 ? null : JSON.parse(e);
  }
  readBytes(e, t = 0, r = 0) {
    if (e instanceof ByteArray) {
      let s = e;
      let o = resolveByteCount(r, this.bytesAvailable);
      let d = this.readBytesView(o);
      s.assignBytes(t, d);
      return;
    }
    let a = resolveByteCount(typeof e == "number" ? e : r, this.bytesAvailable);
    return ByteArray.createFromBytes(this.readBytesView(a), true);
  }
  writeByte(e) {
    let t = this.ensureWritableLength(1);
    this._bytes[t] = clampByte(e);
    this.position = t + 1;
  }
  writeBoolean(e) {
    this.writeByte(e ? 1 : 0);
  }
  writeShort(e) {
    let t = this.ensureWritableLength(2);
    this.getDataView().setInt16(t, e, isLittleEndian(this.endian));
    this.position = t + 2;
  }
  writeUnsignedShort(e) {
    let t = this.ensureWritableLength(2);
    this.getDataView().setUint16(t, e & 65535, isLittleEndian(this.endian));
    this.position = t + 2;
  }
  writeUnsignedInt(e) {
    let t = this.ensureWritableLength(4);
    this.getDataView().setUint32(t, e >>> 0, isLittleEndian(this.endian));
    this.position = t + 4;
  }
  writeInt(e) {
    let t = this.ensureWritableLength(4);
    this.getDataView().setInt32(t, e | 0, isLittleEndian(this.endian));
    this.position = t + 4;
  }
  writeFloat(e) {
    let t = this.ensureWritableLength(4);
    this.getDataView().setFloat32(t, e, isLittleEndian(this.endian));
    this.position = t + 4;
  }
  writeDouble(e) {
    let t = this.ensureWritableLength(8);
    this.getDataView().setFloat64(t, e, isLittleEndian(this.endian));
    this.position = t + 8;
  }
  writeUTF(e) {
    let t = utf8Encoder.encode(e);
    this.writeShort(t.length);
    this.writeRawBytes(t);
  }
  writeUTFBytes(e) {
    this.writeRawBytes(utf8Encoder.encode(e));
  }
  writeMultiByte(e, t) {
    let r = t.toLowerCase().replaceAll("-", "_");
    this.writeRawBytes(r === "shift_jis" || r === "sjis" ? ShiftJisCodec.encode(e) : utf8Encoder.encode(e));
  }
  writeObject(e) {
    this.writeUTF(JSON.stringify(e ?? null));
  }
  writeBytes(e, t = 0, r = 0) {
    let a = Math.max(0, t | 0);
    let s = r > 0 ? Math.min(e.length, a + r) : e.length;
    let o = Math.max(0, s - a);
    if (o === 0) return;
    let d = this.ensureWritableLength(o);
    this._bytes.set(e.getBytesView(a, s), d);
    this.position = d + o;
  }
  toString() {
    return utf8Decoder.decode(this.getBytesView());
  }
  static createFromBytes(e, t) {
    let r = Object.create(ByteArray.prototype);
    r._bytes = t ? e.slice() : e;
    r._length = e.length;
    r._view = null;
    r.position = 0;
    r.endian = "bigEndian";
    r.objectEncoding = 0;
    return r;
  }
  getBytesView(e = 0, t = this._length) {
    let r = Math.max(0, Math.min(this._length, e | 0));
    let a = Math.max(r, Math.min(this._length, t | 0));
    return this._bytes.subarray(r, a);
  }
  readBytesView(e) {
    let t = Math.min(this.position, this.length);
    let r = Math.min(this.length, t + Math.max(0, e));
    let bytesView = this.getBytesView(t, r);
    this.position = r;
    return bytesView;
  }
  ensureWritableLength(e) {
    let t = Math.max(0, this.position | 0);
    let r = t + Math.max(0, e);
    if (r > this.length) {
      this.length = r;
    }
    return t;
  }
  ensureCapacity(e) {
    if (e <= this._bytes.length) return;
    let t = Math.max(8, this._bytes.length);
    for (; t < e;) t *= 2;
    let uint8Array = new Uint8Array(t);
    uint8Array.set(this.getBytesView());
    this._bytes = uint8Array;
    this._view = null;
  }
  assignBytes(e, t) {
    let position = this.position;
    let a = Math.max(0, e | 0);
    let s = a + t.length;
    if (a > this._length) {
      this.length = a;
    }
    this.ensureCapacity(s);
    this._bytes.set(t, a);
    if (s > this._length) {
      this._length = s;
    }
    this.position = position;
  }
  writeRawBytes(e) {
    let length = e.length;
    let r = this.ensureWritableLength(length);
    if (e instanceof Uint8Array) this._bytes.set(e, r);
    else if (isByteTypedArray(e)) this._bytes.set(new Uint8Array(e.buffer, e.byteOffset, e.byteLength), r);
    else for (let i = 0; i < length; i++) this._bytes[r + i] = clampByte(Number(e[i] ?? 0));
    this.position = r + length;
  }
  getDataView() {
    if (
      this._view == null ||
      this._view.buffer !== this._bytes.buffer ||
      this._view.byteOffset !== this._bytes.byteOffset ||
      this._view.byteLength !== this._bytes.byteLength
    ) {
      this._view = new DataView(this._bytes.buffer, this._bytes.byteOffset, this._bytes.byteLength);
    }
    return this._view;
  }
  resolveReadOffset(e) {
    let t = Math.min(this.position, this.length);
    let r = Math.min(this.length, t + Math.max(0, e));
    this.position = r;
    if (r - t < e) throw new RangeError("End of file was encountered.");
    return t;
  }
};
