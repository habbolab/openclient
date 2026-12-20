var SHA1 = class SHA1 extends SHABase {
  static {
    __name(this, "SHA1");
  }
  static HASH_SIZE = 20;
  getHashSize() {
    return SHA1.HASH_SIZE;
  }
  core(words, bitLength) {
    words[bitLength >> 5] = (words[bitLength >> 5] ?? 0) | (128 << (24 - (bitLength % 32)));
    words[(((bitLength + 64) >> 9) << 4) + 15] = bitLength >>> 0;
    let schedule = new Array(80).fill(0);
    let stateA = 1732584193;
    let stateB = 4023233417;
    let stateC = 2562383102;
    let stateD = 271733878;
    let stateE = 3285377520;
    for (let i = 0; i < words.length; i += 16) {
      let savedA = stateA;
      let savedB = stateB;
      let savedC = stateC;
      let savedD = stateD;
      let savedE = stateE;
      for (let j = 0; j < 80; j++) {
        if (j < 16) {
          schedule[j] = words[i + j] ?? 0;
        } else {
          schedule[j] = this.rol(
            (schedule[j - 3] ?? 0) ^ (schedule[j - 8] ?? 0) ^ (schedule[j - 14] ?? 0) ^ (schedule[j - 16] ?? 0),
            1,
          );
        }
        let temp =
          (this.rol(stateA, 5) +
            this.roundFunctionFt(j, stateB, stateC, stateD) +
            stateE +
            (schedule[j] ?? 0) +
            this.kt(j)) >>>
          0;
        stateE = stateD;
        stateD = stateC;
        stateC = this.rol(stateB, 30);
        stateB = stateA;
        stateA = temp;
      }
      stateA = (stateA + savedA) >>> 0;
      stateB = (stateB + savedB) >>> 0;
      stateC = (stateC + savedC) >>> 0;
      stateD = (stateD + savedD) >>> 0;
      stateE = (stateE + savedE) >>> 0;
    }
    return [stateA, stateB, stateC, stateD, stateE];
  }
  toString() {
    return "sha1";
  }
  rol(value, shift) {
    return ((value << shift) | (value >>> (32 - shift))) >>> 0;
  }
  roundFunctionFt(round, stateB, stateC, stateD) {
    return round < 20
      ? ((stateB & stateC) | (~stateB & stateD)) >>> 0
      : round < 40
        ? (stateB ^ stateC ^ stateD) >>> 0
        : round < 60
          ? ((stateB & stateC) | (stateB & stateD) | (stateC & stateD)) >>> 0
          : (stateB ^ stateC ^ stateD) >>> 0;
  }
  kt(round) {
    return round < 20 ? 1518500249 : round < 40 ? 1859775393 : round < 60 ? 2400959708 : 3395469782;
  }
};
