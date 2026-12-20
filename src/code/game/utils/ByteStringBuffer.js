var utf8TextEncoder = new TextEncoder();
var utf8TextDecoder = new TextDecoder();
var ByteStringBuffer = class ByteStringBuffer {
  static {
    __name(this, "ByteStringBuffer");
  }
  _buffer = [];
  _backBuffer = [];
  _position = 0;
  constructor(e = 0, t = null) {
    this._buffer = new Array(e >>> 0).fill(0);
    if (t) {
      this.writeStringBytes(t);
    }
  }
  appendByteArray(e, t = 0, r = 0) {
    let a = Math.min(t + r, e.length);
    return t >= a ? this : (this.writeRawBytes(this.byteArrayToValues(e), t, a - t), this);
  }
  appendChar(e) {
    this.writeByte(e);
    return this;
  }
  appendChars(...e) {
    return this.appendCharArray(e);
  }
  appendCharArray(e) {
    for (let t of e) this.writeByte(Number(t));
    return this;
  }
  appendCharVectorI(e) {
    return this.appendCharArray(e);
  }
  appendCharVectorU(e) {
    return this.appendCharArray(e);
  }
  appendInt(e) {
    this.writeInt(e);
    return this;
  }
  appendInts(...e) {
    return this.appendIntArray(e);
  }
  appendIntArray(e) {
    for (let t of e) this.writeInt(Number(t));
    return this;
  }
  appendIntVector(e) {
    return this.appendIntArray(e);
  }
  appendString(e) {
    this.writeStringBytes(String(e));
    return this;
  }
  appendStrings(...e) {
    return this.appendStringArray(e);
  }
  appendStringArray(e) {
    for (let t of e) this.writeStringBytes(String(t));
    return this;
  }
  appendStringBuffer(e, t = 0, r = 0) {
    let a = e._buffer.slice();
    let s = Math.min(t + r, a.length);
    return t >= s ? this : (this.writeRawBytes(a, t, s - t), this);
  }
  appendStringVector(e) {
    return this.appendStringArray(e);
  }
  appendUintVector(e) {
    return this.appendIntArray(e);
  }
  byteAt(e) {
    return e < this._buffer.length ? (this._buffer[e] ?? 0) : 0;
  }
  charAt(e) {
    return this.toString().charAt(e);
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
  count(e) {
    if (!e) return 0;
    let t = Array.from(utf8TextEncoder.encode(e));
    let r = 0;
    let a = 0;
    for (let s of this._buffer)
      if (s === t[r]) {
        r++;
        if (r === t.length) {
          a++;
          r = 0;
        }
      } else {
        r = 0;
      }
    return a;
  }
  countChar(e) {
    let t = 0;
    for (let r of this._buffer)
      if (r === (e & 255)) {
        t++;
      }
    return t;
  }
  deleteCharAt(e) {
    if (!(this.length === 0 || e >= this.length)) {
      this._buffer.splice(e, 1);
      this._position = Math.max(0, this._position - 1);
    }
  }
  deleteCharsAt(e, t) {
    if (!(this.length === 0 || e >= this.length || t <= 0)) {
      this._buffer.splice(e, t);
      this._position = Math.max(0, this._position - t);
    }
  }
  empty() {
    return !this._position;
  }
  getBytesAt(e, t, r, a = 0) {
    let s = r ?? new ByteArray();
    if (a < s.length) {
      a = s.length;
    }
    for (let i = 0; i < t; i++) s.writeByte(this._buffer[e + i] ?? 0);
    s.position = a;
    return s;
  }
  insertByteArray(e, t, r = 0, a = 0) {
    return e > this.length
      ? this.appendByteArray(t, r, a)
      : (this.insertRawBytes(e, this.byteArrayRangeToValues(t, r, a)), this);
  }
  insertChar(e, t) {
    return e > this.length ? this.appendChar(t) : (this.insertRawBytes(e, [t & 255]), this);
  }
  insertChars(e, ...t) {
    return this.insertCharArray(e, t);
  }
  insertCharArray(e, t) {
    return e > this.length
      ? this.appendCharArray(t)
      : (this.insertRawBytes(
          e,
          t.map((r) => Number(r) & 255),
        ),
        this);
  }
  insertCharVectorI(e, t) {
    return this.insertCharArray(e, t);
  }
  insertCharVectorU(e, t) {
    return this.insertCharArray(e, t);
  }
  insertInt(e, t) {
    return e > this.length ? this.appendInt(t) : (this.insertRawBytes(e, this.intToBytes(t)), this);
  }
  insertInts(e, ...t) {
    return this.insertIntArray(e, t);
  }
  insertIntArray(e, t) {
    if (e > this.length) return this.appendIntArray(t);
    let r = [];
    for (let a of t) r.push(...this.intToBytes(Number(a)));
    this.insertRawBytes(e, r);
    return this;
  }
  insertIntVector(e, t) {
    return this.insertIntArray(e, t);
  }
  insertString(e, t) {
    return e > this.length
      ? this.appendString(t)
      : (this.insertRawBytes(e, Array.from(utf8TextEncoder.encode(String(t)))), this);
  }
  insertStrings(e, ...t) {
    return this.insertStringArray(e, t);
  }
  insertStringArray(e, t) {
    if (e > this.length) return this.appendStringArray(t);
    let r = [];
    for (let a of t) r.push(...utf8TextEncoder.encode(String(a)));
    this.insertRawBytes(e, r);
    return this;
  }
  insertStringBuffer(e, t, r = 0, a = 0) {
    if (e > this.length) return this.appendStringBuffer(t, r, a);
    let s = t._buffer.slice();
    let length = s.length;
    let d = a > length ? length : a;
    return r > d ? this : (this.insertRawBytes(e, s.slice(r, d === 0 ? void 0 : r + d)), this);
  }
  insertStringVector(e, t) {
    return this.insertStringArray(e, t);
  }
  insertUintVector(e, t) {
    return this.insertIntArray(e, t);
  }
  indexOf(e, t = 0) {
    if (!e || t >= this.length) return -1;
    let r = Array.from(utf8TextEncoder.encode(e));
    let a = 0;
    for (let i = 0; i < this._buffer.length; i++)
      if (this._buffer[i] === r[a]) {
        a++;
        if (a === r.length) return i - a + 1;
      } else a = 0;
    return -1;
  }
  indexOfChar(e, t = 0) {
    if (t >= this.length) return -1;
    for (let i = 0; i < this._buffer.length; i++) if (this._buffer[i] === (e & 255)) return i;
    return -1;
  }
  lastIndexOf(e, t = Number.MAX_SAFE_INTEGER) {
    if (!e || t >= this.length) return -1;
    let r = Array.from(utf8TextEncoder.encode(e));
    let a = Math.min(t, this._buffer.length);
    let s = -1;
    let o = 0;
    for (let i = 0; i < a; i++)
      if (this._buffer[i] === r[o]) {
        o++;
        if (o === r.length) {
          s = i - o + 1;
          o = 0;
        }
      } else {
        o = 0;
      }
    return s;
  }
  lastIndexOfChar(e, t = Number.MAX_SAFE_INTEGER) {
    let r = Math.min(t, this._buffer.length);
    for (let i = r - 1; i >= 0; i--) if (this._buffer[i] === (e & 255)) return i;
    return -1;
  }
  get length() {
    return this._buffer.length;
  }
  set length(e) {
    let t = Math.max(0, e | 0);
    if (t < this._buffer.length) this._buffer.length = t;
    else for (; this._buffer.length < t;) this._buffer.push(0);
    if (this._position > t) {
      this._position = t;
    }
  }
  replace(position, t) {
    let position2 = this._position;
    this._position = position;
    this.writeStringBytes(t);
    if (this._position < position2) {
      this._position = position2;
    }
    return this;
  }
  replaceBytes(e, t, r, a = 0) {
    let s = this.byteArrayToValues(r);
    let o = a;
    let d = e;
    let length = s.length;
    let f = Math.min(t, this._buffer.length);
    for (; d < f && o < length;) this._buffer[d++] = s[o++] ?? 0;
    return this;
  }
  replaceChar(e, t) {
    let r = 0;
    for (let i = 0; i < this._buffer.length; i++)
      if (this._buffer[i] === (e & 255)) {
        this._buffer[i] = t & 255;
        r++;
      }
    return r;
  }
  replaceCharVoid(e, t) {
    this.replaceChar(e, t);
    return this;
  }
  replaceFirstChar(e, t) {
    let r = this.indexOfChar(e);
    if (r >= 0) {
      this._buffer[r] = t & 255;
    }
    return this;
  }
  replaceLastChar(e, t) {
    let r = this.lastIndexOfChar(e, this._buffer.length);
    if (r >= 0) {
      this._buffer[r] = t & 255;
    }
    return this;
  }
  replaceNthChar(e, t, r) {
    let a = 0;
    for (let i = 0; i < this._buffer.length; i++)
      if (this._buffer[i] === (e & 255) && a++ === r) {
        this._buffer[i] = t & 255;
        return this;
      }
    return this;
  }
  replaceRange(e, t, r, a = 0) {
    let s = Array.from(utf8TextEncoder.encode(r));
    let o = a;
    let d = e;
    let c = Math.min(t, this._buffer.length);
    for (; d < c && o < s.length;) this._buffer[d++] = s[o++] ?? 0;
    return this;
  }
  reset(e = 0) {
    let t = ByteArray.fromBytesCopy(Uint8Array.from(this._buffer));
    this._buffer = new Array(Math.max(0, e)).fill(0);
    this._backBuffer = [];
    this._position = 0;
    return t;
  }
  reverse() {
    this._buffer.reverse();
    this._position = this._buffer.length;
    return this;
  }
  setByteAt(e, t) {
    if (e < this._buffer.length) {
      this._buffer[e] = t & 255;
    }
    return this;
  }
  setCharAt(e, t) {
    if (!t || t.length !== 1) throw new TypeError("Char length must be 1.");
    if (e >= this.length) throw new RangeError(`Index ${e} outside range ${this.length}.`);
    let r = Array.from(utf8TextEncoder.encode(t))[0] ?? 0;
    this._buffer[e] = r;
    return this;
  }
  size() {
    let index = this._buffer.indexOf(0);
    return index >= 0 ? index : this._buffer.length;
  }
  subbuf(e = 0, t = Number.MAX_SAFE_INTEGER) {
    let byteStringBuffer = new ByteStringBuffer();
    byteStringBuffer.appendStringBuffer(this, e, t);
    return byteStringBuffer;
  }
  subbuffer(e, t = Number.MAX_SAFE_INTEGER) {
    let byteStringBuffer = new ByteStringBuffer();
    let a = Math.min(t, this.length);
    byteStringBuffer.appendStringBuffer(this, e, a - e);
    return byteStringBuffer;
  }
  substr(e = 0, t = 4294967295) {
    e >>>= 0;
    t >>>= 0;
    return t ? this.toString(e, Math.min(e + t, 4294967295)) : "";
  }
  substring(e, t = Number.MAX_SAFE_INTEGER) {
    return t <= e ? "" : this.toString(e, t);
  }
  toString(e = 0, t = 0) {
    e >>>= 0;
    t >>>= 0;
    if (!t || t > this._position) {
      t = this._position;
    }
    return e >= t ? "" : utf8TextDecoder.decode(Uint8Array.from(this._buffer.slice(e, t)));
  }
  trimToSize(e = 0) {
    let t = e || this.size();
    return t >= this._buffer.length ? this._buffer.length : ((this._buffer.length = t), (this._position = t), t);
  }
  trimToSizeVoid(e = 0) {
    this.trimToSize(e);
    return this;
  }
  byteArrayToValues(e) {
    return Array.from(e.toUint8Array());
  }
  byteArrayRangeToValues(e, t, r) {
    return this.byteArrayToValues(e).slice(t, r === 0 ? void 0 : t + r);
  }
  writeByte(e) {
    let t = e & 255;
    if (this._position < this._buffer.length) {
      this._buffer[this._position] = t;
    } else {
      this._buffer.push(t);
    }
    this._position++;
  }
  writeInt(e) {
    for (let t of this.intToBytes(e)) this.writeByte(t);
  }
  writeStringBytes(e) {
    for (let t of utf8TextEncoder.encode(e)) this.writeByte(t);
  }
  writeRawBytes(e, t = 0, r = 0) {
    let a = r > 0 ? Math.min(e.length, t + r) : e.length;
    for (let i = t; i < a; i++) this.writeByte(e[i] ?? 0);
  }
  insertRawBytes(position, t) {
    let r = this._buffer.slice(position);
    this._backBuffer = r;
    this._buffer.length = position;
    this._position = position;
    this.writeRawBytes(t);
    this.writeRawBytes(this._backBuffer);
  }
  intToBytes(e) {
    let uint8Array = new Uint8Array(4);
    new DataView(uint8Array.buffer).setInt32(0, e | 0, false);
    return Array.from(uint8Array);
  }
};
