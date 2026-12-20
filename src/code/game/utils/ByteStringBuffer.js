var utf8TextEncoder = new TextEncoder();
var utf8TextDecoder = new TextDecoder();
var ByteStringBuffer = class ByteStringBuffer {
  static {
    __name(this, "ByteStringBuffer");
  }
  _buffer = [];
  _backBuffer = [];
  _position = 0;
  constructor(size = 0, text = null) {
    this._buffer = new Array(size >>> 0).fill(0);
    if (text) {
      this.writeStringBytes(text);
    }
  }
  appendByteArray(byteArray, offset = 0, length = 0) {
    let end = Math.min(offset + length, byteArray.length);
    return offset >= end ? this : (this.writeRawBytes(this.byteArrayToValues(byteArray), offset, end - offset), this);
  }
  appendChar(charCode) {
    this.writeByte(charCode);
    return this;
  }
  appendChars(...charCodes) {
    return this.appendCharArray(charCodes);
  }
  appendCharArray(charCodes) {
    for (let charCode of charCodes) this.writeByte(Number(charCode));
    return this;
  }
  appendCharVectorI(charCodes) {
    return this.appendCharArray(charCodes);
  }
  appendCharVectorU(charCodes) {
    return this.appendCharArray(charCodes);
  }
  appendInt(value) {
    this.writeInt(value);
    return this;
  }
  appendInts(...values) {
    return this.appendIntArray(values);
  }
  appendIntArray(values) {
    for (let value of values) this.writeInt(Number(value));
    return this;
  }
  appendIntVector(values) {
    return this.appendIntArray(values);
  }
  appendString(text) {
    this.writeStringBytes(String(text));
    return this;
  }
  appendStrings(...texts) {
    return this.appendStringArray(texts);
  }
  appendStringArray(texts) {
    for (let text of texts) this.writeStringBytes(String(text));
    return this;
  }
  appendStringBuffer(buffer, offset = 0, length = 0) {
    let bytes = buffer._buffer.slice();
    let end = Math.min(offset + length, bytes.length);
    return offset >= end ? this : (this.writeRawBytes(bytes, offset, end - offset), this);
  }
  appendStringVector(texts) {
    return this.appendStringArray(texts);
  }
  appendUintVector(values) {
    return this.appendIntArray(values);
  }
  byteAt(index) {
    return index < this._buffer.length ? (this._buffer[index] ?? 0) : 0;
  }
  charAt(index) {
    return this.toString().charAt(index);
  }
  clear() {
    if (this._buffer.length > 0) {
      this._buffer = [];
    }
    if (this._backBuffer.length > 0) {
      this._backBuffer = [];
    }
    this._position = 0;
  }
  count(text) {
    if (!text) return 0;
    let needle = Array.from(utf8TextEncoder.encode(text));
    let matched = 0;
    let count = 0;
    for (let byte of this._buffer)
      if (byte === needle[matched]) {
        matched++;
        if (matched === needle.length) {
          count++;
          matched = 0;
        }
      } else {
        matched = 0;
      }
    return count;
  }
  countChar(charCode) {
    let count = 0;
    for (let byte of this._buffer)
      if (byte === (charCode & 255)) {
        count++;
      }
    return count;
  }
  deleteCharAt(index) {
    if (!(this.length === 0 || index >= this.length)) {
      this._buffer.splice(index, 1);
      this._position = Math.max(0, this._position - 1);
    }
  }
  deleteCharsAt(index, count) {
    if (!(this.length === 0 || index >= this.length || count <= 0)) {
      this._buffer.splice(index, count);
      this._position = Math.max(0, this._position - count);
    }
  }
  empty() {
    return !this._position;
  }
  getBytesAt(offset, length, byteArray, position = 0) {
    let result = byteArray ?? new ByteArray();
    if (position < result.length) {
      position = result.length;
    }
    for (let i = 0; i < length; i++) result.writeByte(this._buffer[offset + i] ?? 0);
    result.position = position;
    return result;
  }
  insertByteArray(index, byteArray, offset = 0, length = 0) {
    return index > this.length
      ? this.appendByteArray(byteArray, offset, length)
      : (this.insertRawBytes(index, this.byteArrayRangeToValues(byteArray, offset, length)), this);
  }
  insertChar(index, charCode) {
    return index > this.length ? this.appendChar(charCode) : (this.insertRawBytes(index, [charCode & 255]), this);
  }
  insertChars(index, ...charCodes) {
    return this.insertCharArray(index, charCodes);
  }
  insertCharArray(index, charCodes) {
    return index > this.length
      ? this.appendCharArray(charCodes)
      : (this.insertRawBytes(
          index,
          charCodes.map((charCode) => Number(charCode) & 255),
        ),
        this);
  }
  insertCharVectorI(index, charCodes) {
    return this.insertCharArray(index, charCodes);
  }
  insertCharVectorU(index, charCodes) {
    return this.insertCharArray(index, charCodes);
  }
  insertInt(index, value) {
    return index > this.length ? this.appendInt(value) : (this.insertRawBytes(index, this.intToBytes(value)), this);
  }
  insertInts(index, ...values) {
    return this.insertIntArray(index, values);
  }
  insertIntArray(index, values) {
    if (index > this.length) return this.appendIntArray(values);
    let bytes = [];
    for (let value of values) bytes.push(...this.intToBytes(Number(value)));
    this.insertRawBytes(index, bytes);
    return this;
  }
  insertIntVector(index, values) {
    return this.insertIntArray(index, values);
  }
  insertString(index, text) {
    return index > this.length
      ? this.appendString(text)
      : (this.insertRawBytes(index, Array.from(utf8TextEncoder.encode(String(text)))), this);
  }
  insertStrings(index, ...texts) {
    return this.insertStringArray(index, texts);
  }
  insertStringArray(index, texts) {
    if (index > this.length) return this.appendStringArray(texts);
    let bytes = [];
    for (let text of texts) bytes.push(...utf8TextEncoder.encode(String(text)));
    this.insertRawBytes(index, bytes);
    return this;
  }
  insertStringBuffer(index, buffer, offset = 0, maxLength = 0) {
    if (index > this.length) return this.appendStringBuffer(buffer, offset, maxLength);
    let bytes = buffer._buffer.slice();
    let length = bytes.length;
    let count = maxLength > length ? length : maxLength;
    return offset > count
      ? this
      : (this.insertRawBytes(index, bytes.slice(offset, count === 0 ? void 0 : offset + count)), this);
  }
  insertStringVector(index, texts) {
    return this.insertStringArray(index, texts);
  }
  insertUintVector(index, values) {
    return this.insertIntArray(index, values);
  }
  indexOf(text, start = 0) {
    if (!text || start >= this.length) return -1;
    let needle = Array.from(utf8TextEncoder.encode(text));
    let matched = 0;
    for (let i = 0; i < this._buffer.length; i++)
      if (this._buffer[i] === needle[matched]) {
        matched++;
        if (matched === needle.length) return i - matched + 1;
      } else matched = 0;
    return -1;
  }
  indexOfChar(charCode, start = 0) {
    if (start >= this.length) return -1;
    for (let i = 0; i < this._buffer.length; i++) if (this._buffer[i] === (charCode & 255)) return i;
    return -1;
  }
  lastIndexOf(text, end = Number.MAX_SAFE_INTEGER) {
    if (!text || end >= this.length) return -1;
    let needle = Array.from(utf8TextEncoder.encode(text));
    let limit = Math.min(end, this._buffer.length);
    let found = -1;
    let matched = 0;
    for (let i = 0; i < limit; i++)
      if (this._buffer[i] === needle[matched]) {
        matched++;
        if (matched === needle.length) {
          found = i - matched + 1;
          matched = 0;
        }
      } else {
        matched = 0;
      }
    return found;
  }
  lastIndexOfChar(charCode, end = Number.MAX_SAFE_INTEGER) {
    let limit = Math.min(end, this._buffer.length);
    for (let i = limit - 1; i >= 0; i--) if (this._buffer[i] === (charCode & 255)) return i;
    return -1;
  }
  get length() {
    return this._buffer.length;
  }
  set length(value) {
    let size = Math.max(0, value | 0);
    if (size < this._buffer.length) this._buffer.length = size;
    else for (; this._buffer.length < size;) this._buffer.push(0);
    if (this._position > size) {
      this._position = size;
    }
  }
  replace(position, text) {
    let previousPosition = this._position;
    this._position = position;
    this.writeStringBytes(text);
    if (this._position < previousPosition) {
      this._position = previousPosition;
    }
    return this;
  }
  replaceBytes(start, end, byteArray, sourceOffset = 0) {
    let values = this.byteArrayToValues(byteArray);
    let sourceIndex = sourceOffset;
    let targetIndex = start;
    let length = values.length;
    let limit = Math.min(end, this._buffer.length);
    for (; targetIndex < limit && sourceIndex < length;) this._buffer[targetIndex++] = values[sourceIndex++] ?? 0;
    return this;
  }
  replaceChar(oldChar, newChar) {
    let count = 0;
    for (let i = 0; i < this._buffer.length; i++)
      if (this._buffer[i] === (oldChar & 255)) {
        this._buffer[i] = newChar & 255;
        count++;
      }
    return count;
  }
  replaceCharVoid(oldChar, newChar) {
    this.replaceChar(oldChar, newChar);
    return this;
  }
  replaceFirstChar(oldChar, newChar) {
    let index = this.indexOfChar(oldChar);
    if (index >= 0) {
      this._buffer[index] = newChar & 255;
    }
    return this;
  }
  replaceLastChar(oldChar, newChar) {
    let index = this.lastIndexOfChar(oldChar, this._buffer.length);
    if (index >= 0) {
      this._buffer[index] = newChar & 255;
    }
    return this;
  }
  replaceNthChar(oldChar, newChar, nth) {
    let seen = 0;
    for (let i = 0; i < this._buffer.length; i++)
      if (this._buffer[i] === (oldChar & 255) && seen++ === nth) {
        this._buffer[i] = newChar & 255;
        return this;
      }
    return this;
  }
  replaceRange(start, end, text, sourceOffset = 0) {
    let bytes = Array.from(utf8TextEncoder.encode(text));
    let sourceIndex = sourceOffset;
    let targetIndex = start;
    let limit = Math.min(end, this._buffer.length);
    for (; targetIndex < limit && sourceIndex < bytes.length;) this._buffer[targetIndex++] = bytes[sourceIndex++] ?? 0;
    return this;
  }
  reset(size = 0) {
    let contents = ByteArray.fromBytesCopy(Uint8Array.from(this._buffer));
    this._buffer = new Array(Math.max(0, size)).fill(0);
    this._backBuffer = [];
    this._position = 0;
    return contents;
  }
  reverse() {
    this._buffer.reverse();
    this._position = this._buffer.length;
    return this;
  }
  setByteAt(index, value) {
    if (index < this._buffer.length) {
      this._buffer[index] = value & 255;
    }
    return this;
  }
  setCharAt(index, char) {
    if (!char || char.length !== 1) throw new TypeError("Char length must be 1.");
    if (index >= this.length) throw new RangeError(`Index ${index} outside range ${this.length}.`);
    let byte = Array.from(utf8TextEncoder.encode(char))[0] ?? 0;
    this._buffer[index] = byte;
    return this;
  }
  size() {
    let index = this._buffer.indexOf(0);
    return index >= 0 ? index : this._buffer.length;
  }
  subbuf(start = 0, length = Number.MAX_SAFE_INTEGER) {
    let byteStringBuffer = new ByteStringBuffer();
    byteStringBuffer.appendStringBuffer(this, start, length);
    return byteStringBuffer;
  }
  subbuffer(start, end = Number.MAX_SAFE_INTEGER) {
    let byteStringBuffer = new ByteStringBuffer();
    let limit = Math.min(end, this.length);
    byteStringBuffer.appendStringBuffer(this, start, limit - start);
    return byteStringBuffer;
  }
  substr(start = 0, length = 4294967295) {
    start >>>= 0;
    length >>>= 0;
    return length ? this.toString(start, Math.min(start + length, 4294967295)) : "";
  }
  substring(start, end = Number.MAX_SAFE_INTEGER) {
    return end <= start ? "" : this.toString(start, end);
  }
  toString(start = 0, end = 0) {
    start >>>= 0;
    end >>>= 0;
    if (!end || end > this._position) {
      end = this._position;
    }
    return start >= end ? "" : utf8TextDecoder.decode(Uint8Array.from(this._buffer.slice(start, end)));
  }
  trimToSize(size = 0) {
    let newSize = size || this.size();
    return newSize >= this._buffer.length
      ? this._buffer.length
      : ((this._buffer.length = newSize), (this._position = newSize), newSize);
  }
  trimToSizeVoid(size = 0) {
    this.trimToSize(size);
    return this;
  }
  byteArrayToValues(byteArray) {
    return Array.from(byteArray.toUint8Array());
  }
  byteArrayRangeToValues(byteArray, start, length) {
    return this.byteArrayToValues(byteArray).slice(start, length === 0 ? void 0 : start + length);
  }
  writeByte(value) {
    let byte = value & 255;
    if (this._position < this._buffer.length) {
      this._buffer[this._position] = byte;
    } else {
      this._buffer.push(byte);
    }
    this._position++;
  }
  writeInt(value) {
    for (let byte of this.intToBytes(value)) this.writeByte(byte);
  }
  writeStringBytes(text) {
    for (let byte of utf8TextEncoder.encode(text)) this.writeByte(byte);
  }
  writeRawBytes(bytes, start = 0, length = 0) {
    let end = length > 0 ? Math.min(bytes.length, start + length) : bytes.length;
    for (let i = start; i < end; i++) this.writeByte(bytes[i] ?? 0);
  }
  insertRawBytes(position, bytes) {
    let tail = this._buffer.slice(position);
    this._backBuffer = tail;
    this._buffer.length = position;
    this._position = position;
    this.writeRawBytes(bytes);
    this.writeRawBytes(this._backBuffer);
  }
  intToBytes(value) {
    let uint8Array = new Uint8Array(4);
    new DataView(uint8Array.buffer).setInt32(0, value | 0, false);
    return Array.from(uint8Array);
  }
};
