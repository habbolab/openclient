var XTeaKey = class XTeaKey {
  static {
    __name(this, "XTeaKey");
  }
  _numRounds = 64;
  _keyWords;
  constructor(key) {
    key.position = 0;
    this._keyWords = [key.readUnsignedInt(), key.readUnsignedInt(), key.readUnsignedInt(), key.readUnsignedInt()];
  }
  static parseKey(hex) {
    let byteArray = new ByteArray();
    byteArray.writeUnsignedInt(parseInt(hex.substr(0, 8), 16));
    byteArray.writeUnsignedInt(parseInt(hex.substr(8, 8), 16));
    byteArray.writeUnsignedInt(parseInt(hex.substr(16, 8), 16));
    byteArray.writeUnsignedInt(parseInt(hex.substr(24, 8), 16));
    byteArray.position = 0;
    return new XTeaKey(byteArray);
  }
  getBlockSize() {
    return 8;
  }
  encrypt(bytes, offset = 0) {
    bytes.position = offset;
    let v0 = bytes.readUnsignedInt() >>> 0;
    let v1 = bytes.readUnsignedInt() >>> 0;
    let sum = 0;
    let delta = 2654435769;
    for (let i = 0; i < this._numRounds; i++) {
      v0 = (v0 + ((((v1 << 4) ^ (v1 >>> 5)) + v1) ^ ((sum + this._keyWords[sum & 3]) >>> 0))) >>> 0;
      sum = (sum + delta) >>> 0;
      v1 = (v1 + ((((v0 << 4) ^ (v0 >>> 5)) + v0) ^ ((sum + this._keyWords[(sum >>> 11) & 3]) >>> 0))) >>> 0;
    }
    let byteArray = new ByteArray();
    byteArray.writeUnsignedInt(v0);
    byteArray.writeUnsignedInt(v1);
    let data = byteArrayToNumbers(bytes);
    let block = byteArrayToNumbers(byteArray);
    data.splice(offset, block.length, ...block);
    replaceBytes(bytes, data);
  }
  decrypt(bytes, offset = 0) {
    bytes.position = offset;
    let v0 = bytes.readUnsignedInt() >>> 0;
    let v1 = bytes.readUnsignedInt() >>> 0;
    let delta = 2654435769;
    let sum = (delta * this._numRounds) >>> 0;
    for (let i = 0; i < this._numRounds; i++) {
      v1 = (v1 - ((((v0 << 4) ^ (v0 >>> 5)) + v0) ^ ((sum + this._keyWords[(sum >>> 11) & 3]) >>> 0))) >>> 0;
      sum = (sum - delta) >>> 0;
      v0 = (v0 - ((((v1 << 4) ^ (v1 >>> 5)) + v1) ^ ((sum + this._keyWords[sum & 3]) >>> 0))) >>> 0;
    }
    let byteArray = new ByteArray();
    byteArray.writeUnsignedInt(v0);
    byteArray.writeUnsignedInt(v1);
    let data = byteArrayToNumbers(bytes);
    let block = byteArrayToNumbers(byteArray);
    data.splice(offset, block.length, ...block);
    replaceBytes(bytes, data);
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
