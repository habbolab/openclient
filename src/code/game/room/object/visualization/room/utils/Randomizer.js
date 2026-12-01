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
  set seed(e) {
    this._seed = e | 0;
  }
  set modulus(e) {
    e |= 0;
    this._modulus = e < 1 ? 1 : e;
  }
  dispose() {}
  static setSeed(e = Randomizer.DEFAULT_SEED) {
    Randomizer.Randomizer().seed = e;
  }
  static setModulus(e = Randomizer.DEFAULT_MODULUS) {
    Randomizer.Randomizer().modulus = e;
  }
  static getValues(e, t, r) {
    return Randomizer.Randomizer().getRandomValues(e, t, r);
  }
  static getArray(e, t) {
    return Randomizer.Randomizer().getRandomArray(e, t);
  }
  getRandomValues(e, t, r) {
    e |= 0;
    t |= 0;
    r |= 0;
    let a = [];
    for (let s = 0; s < e; s++) a.push(this.iterateScaled(t, (r - t) | 0));
    return a;
  }
  getRandomArray(e, t) {
    e |= 0;
    t |= 0;
    if (e > t || t > 1e3) return null;
    let r = Array.from({ length: t + 1 }, (s, o) => o);
    let a = [];
    for (let s = 0; s < e; s++) {
      let o = this.iterateScaled(0, r.length - 1);
      a.push(r[o]);
      r.splice(o, 1);
    }
    return a;
  }
  iterate() {
    let e = (this._multiplier * this._seed + this._increment) | 0;
    if (e < 0) {
      e = -e | 0;
    }
    e = (e % this._modulus) | 0;
    this._seed = e;
    return e;
  }
  iterateScaled(e, t) {
    let r = this.iterate();
    return t < 1 ? e : (e + (r / this._modulus) * t) | 0;
  }
  static Randomizer() {
    if (Randomizer._randomizerInstance == null) {
      Randomizer._randomizerInstance = new Randomizer();
    }
    return Randomizer._randomizerInstance;
  }
};
