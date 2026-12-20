var Randomizer = class Randomizer {
  static {
    __name(this, "Randomizer_");
  }
  static DEFAULT_SEED = 1;
  static DEFAULT_MODULUS = 16777216;
  static _randomizerInstance = null;
  _seed = Randomizer.DEFAULT_SEED;
  _modulus = Randomizer.DEFAULT_MODULUS;
  _multiplier = 69069;
  _increment = 5;
  set seed(seed) {
    this._seed = seed | 0;
  }
  set modulus(modulus) {
    modulus |= 0;
    this._modulus = modulus < 1 ? 1 : modulus;
  }
  dispose() {}
  static setSeed(seed = Randomizer.DEFAULT_SEED) {
    Randomizer.Randomizer().seed = seed;
  }
  static setModulus(modulus = Randomizer.DEFAULT_MODULUS) {
    Randomizer.Randomizer().modulus = modulus;
  }
  static getValues(count, min, max) {
    return Randomizer.Randomizer().getRandomValues(count, min, max);
  }
  static getArray(count, maxValue) {
    return Randomizer.Randomizer().getRandomArray(count, maxValue);
  }
  getRandomValues(count, min, max) {
    count |= 0;
    min |= 0;
    max |= 0;
    let values = [];
    for (let i = 0; i < count; i++) values.push(this.iterateScaled(min, (max - min) | 0));
    return values;
  }
  getRandomArray(count, maxValue) {
    count |= 0;
    maxValue |= 0;
    if (count > maxValue || maxValue > 1e3) return null;
    let pool = Array.from({ length: maxValue + 1 }, (value, index) => index);
    let picked = [];
    for (let i = 0; i < count; i++) {
      let poolIndex = this.iterateScaled(0, pool.length - 1);
      picked.push(pool[poolIndex]);
      pool.splice(poolIndex, 1);
    }
    return picked;
  }
  iterate() {
    let next = (this._multiplier * this._seed + this._increment) | 0;
    if (next < 0) {
      next = -next | 0;
    }
    next = (next % this._modulus) | 0;
    this._seed = next;
    return next;
  }
  iterateScaled(min, range) {
    let value = this.iterate();
    return range < 1 ? min : (min + (value / this._modulus) * range) | 0;
  }
  static Randomizer() {
    if (Randomizer._randomizerInstance == null) {
      Randomizer._randomizerInstance = new Randomizer();
    }
    return Randomizer._randomizerInstance;
  }
};
