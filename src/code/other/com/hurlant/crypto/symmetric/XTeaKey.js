var XTeaKey = class XTeaKey {
  static {
    __name(this, "XTeaKey");
  }
  _numRounds = 64;
  _keyWords;
  constructor(e) {
    e.position = 0;
    this._keyWords = [e.readUnsignedInt(), e.readUnsignedInt(), e.readUnsignedInt(), e.readUnsignedInt()];
  }
  static parseKey(e) {
    let t = new ByteArray();
    t.writeUnsignedInt(parseInt(e.substr(0, 8), 16));
    t.writeUnsignedInt(parseInt(e.substr(8, 8), 16));
    t.writeUnsignedInt(parseInt(e.substr(16, 8), 16));
    t.writeUnsignedInt(parseInt(e.substr(24, 8), 16));
    t.position = 0;
    return new XTeaKey(t);
  }
  getBlockSize() {
    return 8;
  }
  encrypt(e, t = 0) {
    e.position = t;
    let r = e.readUnsignedInt() >>> 0;
    let a = e.readUnsignedInt() >>> 0;
    let s = 0;
    let o = 2654435769;
    for (let l = 0; l < this._numRounds; l++) {
      r = (r + ((((a << 4) ^ (a >>> 5)) + a) ^ ((s + this._keyWords[s & 3]) >>> 0))) >>> 0;
      s = (s + o) >>> 0;
      a = (a + ((((r << 4) ^ (r >>> 5)) + r) ^ ((s + this._keyWords[(s >>> 11) & 3]) >>> 0))) >>> 0;
    }
    let d = new ByteArray();
    d.writeUnsignedInt(r);
    d.writeUnsignedInt(a);
    let c = byteArrayToNumbers(e);
    let f = byteArrayToNumbers(d);
    c.splice(t, f.length, ...f);
    replaceBytes(e, c);
  }
  decrypt(e, t = 0) {
    e.position = t;
    let r = e.readUnsignedInt() >>> 0;
    let a = e.readUnsignedInt() >>> 0;
    let s = 2654435769;
    let o = (s * this._numRounds) >>> 0;
    for (let l = 0; l < this._numRounds; l++) {
      a = (a - ((((r << 4) ^ (r >>> 5)) + r) ^ ((o + this._keyWords[(o >>> 11) & 3]) >>> 0))) >>> 0;
      o = (o - s) >>> 0;
      r = (r - ((((a << 4) ^ (a >>> 5)) + a) ^ ((o + this._keyWords[o & 3]) >>> 0))) >>> 0;
    }
    let d = new ByteArray();
    d.writeUnsignedInt(r);
    d.writeUnsignedInt(a);
    let c = byteArrayToNumbers(e);
    let f = byteArrayToNumbers(d);
    c.splice(t, f.length, ...f);
    replaceBytes(e, c);
  }
  dispose() {
    let e = new Random();
    for (let t = 0; t < this._keyWords.length; t++) this._keyWords[t] = e.nextByte();
    this._keyWords = [];
    e.dispose();
    Memory.gc();
  }
  toString() {
    return "xtea";
  }
};
