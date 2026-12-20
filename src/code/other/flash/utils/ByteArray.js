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
  constructor(source) {
    this._bytes = new Uint8Array(0);
    this._length = 0;
    if (source == null) return;
    if (source instanceof Uint8Array) {
      this._bytes = source.slice();
      this._length = source.length;
      return;
    }
    if (isByteTypedArray(source)) {
      let uint8Array = new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
      this._bytes = uint8Array.slice();
      this._length = uint8Array.length;
      return;
    }
    if (isArrayLike(source)) {
      let arrayLength = toNonNegativeInt(Number(source.length ?? 0));
      let uint8Array = new Uint8Array(arrayLength);
      for (let i = 0; i < arrayLength; i++) uint8Array[i] = clampByte(Number(source[i] ?? 0));
      this._bytes = uint8Array;
      this._length = uint8Array.length;
      return;
    }
    let clampedBytes = Array.from(source, (byte) => clampByte(Number(byte)));
    this._bytes = Uint8Array.from(clampedBytes);
    this._length = this._bytes.length;
  }
  static fromBytesCopy(bytes) {
    return ByteArray.createFromBytes(bytes, true);
  }
  static wrapBytes(bytes) {
    return ByteArray.createFromBytes(bytes, false);
  }
  static fromUTF8String(text) {
    return ByteArray.createFromBytes(utf8Encoder.encode(text), false);
  }
  get length() {
    return this._length;
  }
  set length(value) {
    let newLength = toNonNegativeInt(value);
    if (newLength > this._length) {
      this.ensureCapacity(newLength);
      this._bytes.fill(0, this._length, newLength);
    }
    this._length = newLength;
    if (this.position > newLength) {
      this.position = newLength;
    }
  }
  get bytesAvailable() {
    return Math.max(0, this.length - this.position);
  }
  [Symbol.iterator]() {
    return this.getBytesView()[Symbol.iterator]();
  }
  push(...values) {
    let length = this._length;
    let valueCount = values.length;
    if (valueCount === 0) return this._length;
    this.ensureCapacity(length + valueCount);
    for (let i = 0; i < valueCount; i++) this._bytes[length + i] = clampByte(values[i] ?? 0);
    this._length = length + valueCount;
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
    let value = this._bytes[this.position] ?? 0;
    this.position += 1;
    return value;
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
  readUTFBytes(byteCount = this.bytesAvailable) {
    return utf8Decoder.decode(this.readBytesView(clampToRange(byteCount, this.bytesAvailable)));
  }
  readMultiByte(byteCount, charSet) {
    let bytesView = this.readBytesView(clampToRange(byteCount, this.bytesAvailable));
    let normalizedCharSet = charSet.toLowerCase().replaceAll("-", "_");
    return normalizedCharSet === "shift_jis" || normalizedCharSet === "sjis"
      ? ShiftJisCodec.decode(bytesView)
      : utf8Decoder.decode(bytesView);
  }
  readObject() {
    let json = this.readUTF();
    return json.length === 0 ? null : JSON.parse(json);
  }
  readBytes(target, offset = 0, length = 0) {
    if (target instanceof ByteArray) {
      let targetByteArray = target;
      let byteCount = resolveByteCount(length, this.bytesAvailable);
      let bytesView = this.readBytesView(byteCount);
      targetByteArray.assignBytes(offset, bytesView);
      return;
    }
    let byteCount = resolveByteCount(typeof target == "number" ? target : length, this.bytesAvailable);
    return ByteArray.createFromBytes(this.readBytesView(byteCount), true);
  }
  writeByte(value) {
    let writeOffset = this.ensureWritableLength(1);
    this._bytes[writeOffset] = clampByte(value);
    this.position = writeOffset + 1;
  }
  writeBoolean(value) {
    this.writeByte(value ? 1 : 0);
  }
  writeShort(value) {
    let writeOffset = this.ensureWritableLength(2);
    this.getDataView().setInt16(writeOffset, value, isLittleEndian(this.endian));
    this.position = writeOffset + 2;
  }
  writeUnsignedShort(value) {
    let writeOffset = this.ensureWritableLength(2);
    this.getDataView().setUint16(writeOffset, value & 65535, isLittleEndian(this.endian));
    this.position = writeOffset + 2;
  }
  writeUnsignedInt(value) {
    let writeOffset = this.ensureWritableLength(4);
    this.getDataView().setUint32(writeOffset, value >>> 0, isLittleEndian(this.endian));
    this.position = writeOffset + 4;
  }
  writeInt(value) {
    let writeOffset = this.ensureWritableLength(4);
    this.getDataView().setInt32(writeOffset, value | 0, isLittleEndian(this.endian));
    this.position = writeOffset + 4;
  }
  writeFloat(value) {
    let writeOffset = this.ensureWritableLength(4);
    this.getDataView().setFloat32(writeOffset, value, isLittleEndian(this.endian));
    this.position = writeOffset + 4;
  }
  writeDouble(value) {
    let writeOffset = this.ensureWritableLength(8);
    this.getDataView().setFloat64(writeOffset, value, isLittleEndian(this.endian));
    this.position = writeOffset + 8;
  }
  writeUTF(text) {
    let encodedBytes = utf8Encoder.encode(text);
    this.writeShort(encodedBytes.length);
    this.writeRawBytes(encodedBytes);
  }
  writeUTFBytes(text) {
    this.writeRawBytes(utf8Encoder.encode(text));
  }
  writeMultiByte(text, charSet) {
    let normalizedCharSet = charSet.toLowerCase().replaceAll("-", "_");
    this.writeRawBytes(
      normalizedCharSet === "shift_jis" || normalizedCharSet === "sjis"
        ? ShiftJisCodec.encode(text)
        : utf8Encoder.encode(text),
    );
  }
  writeObject(value) {
    this.writeUTF(JSON.stringify(value ?? null));
  }
  writeBytes(source, offset = 0, length = 0) {
    let startIndex = Math.max(0, offset | 0);
    let endIndex = length > 0 ? Math.min(source.length, startIndex + length) : source.length;
    let byteCount = Math.max(0, endIndex - startIndex);
    if (byteCount === 0) return;
    let writeOffset = this.ensureWritableLength(byteCount);
    this._bytes.set(source.getBytesView(startIndex, endIndex), writeOffset);
    this.position = writeOffset + byteCount;
  }
  toString() {
    return utf8Decoder.decode(this.getBytesView());
  }
  static createFromBytes(bytes, copy) {
    let byteArray = Object.create(ByteArray.prototype);
    byteArray._bytes = copy ? bytes.slice() : bytes;
    byteArray._length = bytes.length;
    byteArray._view = null;
    byteArray.position = 0;
    byteArray.endian = "bigEndian";
    byteArray.objectEncoding = 0;
    return byteArray;
  }
  getBytesView(start = 0, end = this._length) {
    let startIndex = Math.max(0, Math.min(this._length, start | 0));
    let endIndex = Math.max(startIndex, Math.min(this._length, end | 0));
    return this._bytes.subarray(startIndex, endIndex);
  }
  readBytesView(byteCount) {
    let startIndex = Math.min(this.position, this.length);
    let endIndex = Math.min(this.length, startIndex + Math.max(0, byteCount));
    let bytesView = this.getBytesView(startIndex, endIndex);
    this.position = endIndex;
    return bytesView;
  }
  ensureWritableLength(byteCount) {
    let writeOffset = Math.max(0, this.position | 0);
    let requiredLength = writeOffset + Math.max(0, byteCount);
    if (requiredLength > this.length) {
      this.length = requiredLength;
    }
    return writeOffset;
  }
  ensureCapacity(capacity) {
    if (capacity <= this._bytes.length) return;
    let newCapacity = Math.max(8, this._bytes.length);
    for (; newCapacity < capacity;) newCapacity *= 2;
    let uint8Array = new Uint8Array(newCapacity);
    uint8Array.set(this.getBytesView());
    this._bytes = uint8Array;
    this._view = null;
  }
  assignBytes(offset, bytes) {
    let position = this.position;
    let startIndex = Math.max(0, offset | 0);
    let endIndex = startIndex + bytes.length;
    if (startIndex > this._length) {
      this.length = startIndex;
    }
    this.ensureCapacity(endIndex);
    this._bytes.set(bytes, startIndex);
    if (endIndex > this._length) {
      this._length = endIndex;
    }
    this.position = position;
  }
  writeRawBytes(bytes) {
    let length = bytes.length;
    let writeOffset = this.ensureWritableLength(length);
    if (bytes instanceof Uint8Array) this._bytes.set(bytes, writeOffset);
    else if (isByteTypedArray(bytes))
      this._bytes.set(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength), writeOffset);
    else for (let i = 0; i < length; i++) this._bytes[writeOffset + i] = clampByte(Number(bytes[i] ?? 0));
    this.position = writeOffset + length;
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
  resolveReadOffset(byteCount) {
    let startIndex = Math.min(this.position, this.length);
    let endIndex = Math.min(this.length, startIndex + Math.max(0, byteCount));
    this.position = endIndex;
    if (endIndex - startIndex < byteCount) throw new RangeError("End of file was encountered.");
    return startIndex;
  }
};
