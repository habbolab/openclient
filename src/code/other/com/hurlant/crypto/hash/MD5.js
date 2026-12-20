var MD5 = class MD5 {
  static {
    __name(this, "MD5");
  }
  static HASH_SIZE = 16;
  pad_size = 48;
  getInputSize() {
    return 64;
  }
  getHashSize() {
    return MD5.HASH_SIZE;
  }
  getPadSize() {
    return this.pad_size;
  }
  hash(input) {
    let bytes = Array.from(input.toUint8Array());
    let bitLength = bytes.length * 8;
    for (; bytes.length % 4 !== 0;) bytes.push(0);
    let words = [];
    for (let i = 0; i < bytes.length; i += 4)
      words.push(
        ((bytes[i] ?? 0) | ((bytes[i + 1] ?? 0) << 8) | ((bytes[i + 2] ?? 0) << 16) | ((bytes[i + 3] ?? 0) << 24)) >>>
          0,
      );
    let digest = this.core_md5(words, bitLength >>> 0);
    let byteArray = new ByteArray();
    for (let i = 0; i < 4; i++) {
      byteArray.writeByte(digest[i] ?? 0);
      byteArray.writeByte((digest[i] ?? 0) >>> 8);
      byteArray.writeByte((digest[i] ?? 0) >>> 16);
      byteArray.writeByte((digest[i] ?? 0) >>> 24);
    }
    byteArray.position = 0;
    return byteArray;
  }
  toString() {
    return "md5";
  }
  core_md5(words, bitLength) {
    words[bitLength >> 5] = (words[bitLength >> 5] ?? 0) | (128 << (bitLength % 32));
    words[(((bitLength + 64) >>> 9) << 4) + 14] = bitLength >>> 0;
    let stateA = 1732584193;
    let stateB = 4023233417;
    let stateC = 2562383102;
    let stateD = 271733878;
    for (let i = 0; i < words.length; i += 16) {
      for (let j = 0; j < 16; j++) words[i + j] = words[i + j] ?? 0;
      let savedA = stateA;
      let savedB = stateB;
      let savedC = stateC;
      let savedD = stateD;
      stateA = this.ff(stateA, stateB, stateC, stateD, words[i + 0] ?? 0, 7, 3614090360);
      stateD = this.ff(stateD, stateA, stateB, stateC, words[i + 1] ?? 0, 12, 3905402710);
      stateC = this.ff(stateC, stateD, stateA, stateB, words[i + 2] ?? 0, 17, 606105819);
      stateB = this.ff(stateB, stateC, stateD, stateA, words[i + 3] ?? 0, 22, 3250441966);
      stateA = this.ff(stateA, stateB, stateC, stateD, words[i + 4] ?? 0, 7, 4118548399);
      stateD = this.ff(stateD, stateA, stateB, stateC, words[i + 5] ?? 0, 12, 1200080426);
      stateC = this.ff(stateC, stateD, stateA, stateB, words[i + 6] ?? 0, 17, 2821735955);
      stateB = this.ff(stateB, stateC, stateD, stateA, words[i + 7] ?? 0, 22, 4249261313);
      stateA = this.ff(stateA, stateB, stateC, stateD, words[i + 8] ?? 0, 7, 1770035416);
      stateD = this.ff(stateD, stateA, stateB, stateC, words[i + 9] ?? 0, 12, 2336552879);
      stateC = this.ff(stateC, stateD, stateA, stateB, words[i + 10] ?? 0, 17, 4294925233);
      stateB = this.ff(stateB, stateC, stateD, stateA, words[i + 11] ?? 0, 22, 2304563134);
      stateA = this.ff(stateA, stateB, stateC, stateD, words[i + 12] ?? 0, 7, 1804603682);
      stateD = this.ff(stateD, stateA, stateB, stateC, words[i + 13] ?? 0, 12, 4254626195);
      stateC = this.ff(stateC, stateD, stateA, stateB, words[i + 14] ?? 0, 17, 2792965006);
      stateB = this.ff(stateB, stateC, stateD, stateA, words[i + 15] ?? 0, 22, 1236535329);
      stateA = this.gg(stateA, stateB, stateC, stateD, words[i + 1] ?? 0, 5, 4129170786);
      stateD = this.gg(stateD, stateA, stateB, stateC, words[i + 6] ?? 0, 9, 3225465664);
      stateC = this.gg(stateC, stateD, stateA, stateB, words[i + 11] ?? 0, 14, 643717713);
      stateB = this.gg(stateB, stateC, stateD, stateA, words[i + 0] ?? 0, 20, 3921069994);
      stateA = this.gg(stateA, stateB, stateC, stateD, words[i + 5] ?? 0, 5, 3593408605);
      stateD = this.gg(stateD, stateA, stateB, stateC, words[i + 10] ?? 0, 9, 38016083);
      stateC = this.gg(stateC, stateD, stateA, stateB, words[i + 15] ?? 0, 14, 3634488961);
      stateB = this.gg(stateB, stateC, stateD, stateA, words[i + 4] ?? 0, 20, 3889429448);
      stateA = this.gg(stateA, stateB, stateC, stateD, words[i + 9] ?? 0, 5, 568446438);
      stateD = this.gg(stateD, stateA, stateB, stateC, words[i + 14] ?? 0, 9, 3275163606);
      stateC = this.gg(stateC, stateD, stateA, stateB, words[i + 3] ?? 0, 14, 4107603335);
      stateB = this.gg(stateB, stateC, stateD, stateA, words[i + 8] ?? 0, 20, 1163531501);
      stateA = this.gg(stateA, stateB, stateC, stateD, words[i + 13] ?? 0, 5, 2850285829);
      stateD = this.gg(stateD, stateA, stateB, stateC, words[i + 2] ?? 0, 9, 4243563512);
      stateC = this.gg(stateC, stateD, stateA, stateB, words[i + 7] ?? 0, 14, 1735328473);
      stateB = this.gg(stateB, stateC, stateD, stateA, words[i + 12] ?? 0, 20, 2368359562);
      stateA = this.hh(stateA, stateB, stateC, stateD, words[i + 5] ?? 0, 4, 4294588738);
      stateD = this.hh(stateD, stateA, stateB, stateC, words[i + 8] ?? 0, 11, 2272392833);
      stateC = this.hh(stateC, stateD, stateA, stateB, words[i + 11] ?? 0, 16, 1839030562);
      stateB = this.hh(stateB, stateC, stateD, stateA, words[i + 14] ?? 0, 23, 4259657740);
      stateA = this.hh(stateA, stateB, stateC, stateD, words[i + 1] ?? 0, 4, 2763975236);
      stateD = this.hh(stateD, stateA, stateB, stateC, words[i + 4] ?? 0, 11, 1272893353);
      stateC = this.hh(stateC, stateD, stateA, stateB, words[i + 7] ?? 0, 16, 4139469664);
      stateB = this.hh(stateB, stateC, stateD, stateA, words[i + 10] ?? 0, 23, 3200236656);
      stateA = this.hh(stateA, stateB, stateC, stateD, words[i + 13] ?? 0, 4, 681279174);
      stateD = this.hh(stateD, stateA, stateB, stateC, words[i + 0] ?? 0, 11, 3936430074);
      stateC = this.hh(stateC, stateD, stateA, stateB, words[i + 3] ?? 0, 16, 3572445317);
      stateB = this.hh(stateB, stateC, stateD, stateA, words[i + 6] ?? 0, 23, 76029189);
      stateA = this.hh(stateA, stateB, stateC, stateD, words[i + 9] ?? 0, 4, 3654602809);
      stateD = this.hh(stateD, stateA, stateB, stateC, words[i + 12] ?? 0, 11, 3873151461);
      stateC = this.hh(stateC, stateD, stateA, stateB, words[i + 15] ?? 0, 16, 530742520);
      stateB = this.hh(stateB, stateC, stateD, stateA, words[i + 2] ?? 0, 23, 3299628645);
      stateA = this.ii(stateA, stateB, stateC, stateD, words[i + 0] ?? 0, 6, 4096336452);
      stateD = this.ii(stateD, stateA, stateB, stateC, words[i + 7] ?? 0, 10, 1126891415);
      stateC = this.ii(stateC, stateD, stateA, stateB, words[i + 14] ?? 0, 15, 2878612391);
      stateB = this.ii(stateB, stateC, stateD, stateA, words[i + 5] ?? 0, 21, 4237533241);
      stateA = this.ii(stateA, stateB, stateC, stateD, words[i + 12] ?? 0, 6, 1700485571);
      stateD = this.ii(stateD, stateA, stateB, stateC, words[i + 3] ?? 0, 10, 2399980690);
      stateC = this.ii(stateC, stateD, stateA, stateB, words[i + 10] ?? 0, 15, 4293915773);
      stateB = this.ii(stateB, stateC, stateD, stateA, words[i + 1] ?? 0, 21, 2240044497);
      stateA = this.ii(stateA, stateB, stateC, stateD, words[i + 8] ?? 0, 6, 1873313359);
      stateD = this.ii(stateD, stateA, stateB, stateC, words[i + 15] ?? 0, 10, 4264355552);
      stateC = this.ii(stateC, stateD, stateA, stateB, words[i + 6] ?? 0, 15, 2734768916);
      stateB = this.ii(stateB, stateC, stateD, stateA, words[i + 13] ?? 0, 21, 1309151649);
      stateA = this.ii(stateA, stateB, stateC, stateD, words[i + 4] ?? 0, 6, 4149444226);
      stateD = this.ii(stateD, stateA, stateB, stateC, words[i + 11] ?? 0, 10, 3174756917);
      stateC = this.ii(stateC, stateD, stateA, stateB, words[i + 2] ?? 0, 15, 718787259);
      stateB = this.ii(stateB, stateC, stateD, stateA, words[i + 9] ?? 0, 21, 3951481745);
      stateA = (stateA + savedA) >>> 0;
      stateB = (stateB + savedB) >>> 0;
      stateC = (stateC + savedC) >>> 0;
      stateD = (stateD + savedD) >>> 0;
    }
    return [stateA, stateB, stateC, stateD];
  }
  rol(value, shift) {
    return ((value << shift) | (value >>> (32 - shift))) >>> 0;
  }
  cmn(mixed, stateA, stateB, word, shift, constant) {
    return (this.rol((stateA + mixed + word + constant) >>> 0, shift) + stateB) >>> 0;
  }
  ff(stateA, stateB, stateC, stateD, word, shift, constant) {
    return this.cmn(((stateB & stateC) | (~stateB & stateD)) >>> 0, stateA, stateB, word, shift, constant);
  }
  gg(stateA, stateB, stateC, stateD, word, shift, constant) {
    return this.cmn(((stateB & stateD) | (stateC & ~stateD)) >>> 0, stateA, stateB, word, shift, constant);
  }
  hh(stateA, stateB, stateC, stateD, word, shift, constant) {
    return this.cmn((stateB ^ stateC ^ stateD) >>> 0, stateA, stateB, word, shift, constant);
  }
  ii(stateA, stateB, stateC, stateD, word, shift, constant) {
    return this.cmn((stateC ^ (stateB | ~stateD)) >>> 0, stateA, stateB, word, shift, constant);
  }
};
