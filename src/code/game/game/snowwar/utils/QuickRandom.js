var QuickRandom = class {
  static {
    __name(this, "QuickRandom");
  }
  static iterateSeed(seed) {
    let state = seed;
    if (state === 0) {
      state = -1;
    }
    let shifted = state << 13;
    state ^= shifted;
    shifted = state >> 17;
    state ^= shifted;
    shifted = state << 5;
    state ^= shifted;
    return state;
  }
  static getRandomNumber(seed, range) {
    return range === 0 ? 0 : Math.abs(seed) % range;
  }
  static bitPrint(value) {
    let bits = "";
    for (let i = 31; i >= 0; i--) bits += (value & (1 << i)) > 0 ? "1" : "0";
    return bits;
  }
};
