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
    let byteArray = new ByteArray();
    byteArray.writeUnsignedInt(parseInt(e.substr(0, 8), 16));
    byteArray.writeUnsignedInt(parseInt(e.substr(8, 8), 16));
    byteArray.writeUnsignedInt(parseInt(e.substr(16, 8), 16));
    byteArray.writeUnsignedInt(parseInt(e.substr(24, 8), 16));
    byteArray.position = 0;
    return new XTeaKey(byteArray);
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
    for (let i = 0; i < this._numRounds; i++) {
      r = (r + ((((a << 4) ^ (a >>> 5)) + a) ^ ((s + this._keyWords[s & 3]) >>> 0))) >>> 0;
      s = (s + o) >>> 0;
      a = (a + ((((r << 4) ^ (r >>> 5)) + r) ^ ((s + this._keyWords[(s >>> 11) & 3]) >>> 0))) >>> 0;
    }
    let byteArray = new ByteArray();
    byteArray.writeUnsignedInt(r);
    byteArray.writeUnsignedInt(a);
    let c = byteArrayToNumbers(e);
    let f = byteArrayToNumbers(byteArray);
    c.splice(t, f.length, ...f);
    replaceBytes(e, c);
  }
  decrypt(e, t = 0) {
    e.position = t;
    let r = e.readUnsignedInt() >>> 0;
    let a = e.readUnsignedInt() >>> 0;
    let s = 2654435769;
    let o = (s * this._numRounds) >>> 0;
    for (let i = 0; i < this._numRounds; i++) {
      a = (a - ((((r << 4) ^ (r >>> 5)) + r) ^ ((o + this._keyWords[(o >>> 11) & 3]) >>> 0))) >>> 0;
      o = (o - s) >>> 0;
      r = (r - ((((a << 4) ^ (a >>> 5)) + a) ^ ((o + this._keyWords[o & 3]) >>> 0))) >>> 0;
    }
    let byteArray = new ByteArray();
    byteArray.writeUnsignedInt(r);
    byteArray.writeUnsignedInt(a);
    let c = byteArrayToNumbers(e);
    let f = byteArrayToNumbers(byteArray);
    c.splice(t, f.length, ...f);
    replaceBytes(e, c);
  }
  dispose() {
    let random = new Random();
    for (let i = 0; i < this._keyWords.length; i++) this._keyWords[i] = random.nextByte();
    this._keyWords = [];
    random.dispose();
    Memory.gc();
  }
  toString() {
    return "xtea";
  }
};
