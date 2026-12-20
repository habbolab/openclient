var SHA256 = class SHA256 extends SHABase {
  static {
    __name(this, "SHA256");
  }
  static K = [
    1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080,
    310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078,
    604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671,
    3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051,
    2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909,
    275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222,
    2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298,
  ];
  _initialState = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
  getHashSize() {
    return 32;
  }
  core(words, bitLength) {
    words[bitLength >> 5] = (words[bitLength >> 5] ?? 0) | (128 << (24 - (bitLength % 32)));
    words[(((bitLength + 64) >> 9) << 4) + 15] = bitLength >>> 0;
    let schedule = new Array(64).fill(0);
    let stateA = this._initialState[0] ?? 0;
    let stateB = this._initialState[1] ?? 0;
    let stateC = this._initialState[2] ?? 0;
    let stateD = this._initialState[3] ?? 0;
    let stateE = this._initialState[4] ?? 0;
    let stateF = this._initialState[5] ?? 0;
    let stateG = this._initialState[6] ?? 0;
    let stateH = this._initialState[7] ?? 0;
    for (let i = 0; i < words.length; i += 16) {
      let savedA = stateA;
      let savedB = stateB;
      let savedC = stateC;
      let savedD = stateD;
      let savedE = stateE;
      let savedF = stateF;
      let savedG = stateG;
      let savedH = stateH;
      for (let j = 0; j < 64; j++) {
        if (j < 16) schedule[j] = words[i + j] ?? 0;
        else {
          let sigma0 =
            this.rotateRight(schedule[j - 15] ?? 0, 7) ^
            this.rotateRight(schedule[j - 15] ?? 0, 18) ^
            ((schedule[j - 15] ?? 0) >>> 3);
          let sigma1 =
            this.rotateRight(schedule[j - 2] ?? 0, 17) ^
            this.rotateRight(schedule[j - 2] ?? 0, 19) ^
            ((schedule[j - 2] ?? 0) >>> 10);
          schedule[j] = ((schedule[j - 16] ?? 0) + sigma0 + (schedule[j - 7] ?? 0) + sigma1) >>> 0;
        }
        let temp1 =
          (stateH +
            (this.rotateRight(stateE, 6) ^ this.rotateRight(stateE, 11) ^ this.rotateRight(stateE, 25)) +
            ((stateE & stateF) ^ (stateG & ~stateE)) +
            (SHA256.K[j] ?? 0) +
            (schedule[j] ?? 0)) >>>
          0;
        let temp2 =
          ((this.rotateRight(stateA, 2) ^ this.rotateRight(stateA, 13) ^ this.rotateRight(stateA, 22)) +
            ((stateA & stateB) ^ (stateA & stateC) ^ (stateB & stateC))) >>>
          0;
        stateH = stateG;
        stateG = stateF;
        stateF = stateE;
        stateE = (stateD + temp1) >>> 0;
        stateD = stateC;
        stateC = stateB;
        stateB = stateA;
        stateA = (temp1 + temp2) >>> 0;
      }
      stateA = (stateA + savedA) >>> 0;
      stateB = (stateB + savedB) >>> 0;
      stateC = (stateC + savedC) >>> 0;
      stateD = (stateD + savedD) >>> 0;
      stateE = (stateE + savedE) >>> 0;
      stateF = (stateF + savedF) >>> 0;
      stateG = (stateG + savedG) >>> 0;
      stateH = (stateH + savedH) >>> 0;
    }
    return [stateA, stateB, stateC, stateD, stateE, stateF, stateG, stateH];
  }
  toString() {
    return "sha256";
  }
  rotateRight(value, count) {
    return ((value << (32 - count)) | (value >>> count)) >>> 0;
  }
};
