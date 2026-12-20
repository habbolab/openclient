var BigInteger = class BigInteger {
  static {
    __name(this, "BigInteger");
  }
  static {
    bigIntSetFunctionName(this, "BigInteger");
  }
  static DB = 30;
  static DV = 1 << BigInteger.DB;
  static DM = BigInteger.DV - 1;
  static BI_FP = 52;
  static FV = Math.pow(2, BigInteger.BI_FP);
  static F1 = BigInteger.BI_FP - BigInteger.DB;
  static F2 = 2 * BigInteger.DB - BigInteger.BI_FP;
  static lowprimes = [
    2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109,
    113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239,
    241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317, 331, 337, 347, 349, 353, 359, 367, 373, 379,
    383, 389, 397, 401, 409, 419, 421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503, 509,
  ];
  static lplim = (1 << 26) / BigInteger.lowprimes[BigInteger.lowprimes.length - 1];
  static ZERO = new BigInteger(0);
  static ONE = new BigInteger(1);
  t = 0;
  s = 0;
  a = [];
  _value = 0n;
  constructor(e = null, t = 0, r = false) {
    if (typeof e == "string") {
      let a = e.trim();
      this.setValue(
        (t === 0 || t === 16) && !a.startsWith("-")
          ? bigIntFromBytes(Hex.toArray(e).toUint8Array(), r)
          : parseBigIntRadix(e, t || 10),
      );
      return;
    }
    if (e instanceof ByteArray) {
      let a = t || e.length - e.position;
      let s = e.readBytes(a);
      this.setValue(s instanceof ByteArray ? bigIntFromBytes(s.toUint8Array(), r) : 0n);
      return;
    }
    if (typeof e == "bigint") {
      this.setValue(e);
      return;
    }
    if (typeof e == "number") {
      this.setValue(BigInt(Math.trunc(e)));
      return;
    }
    this.sync();
  }
  static nbv(e) {
    return new BigInteger(e);
  }
  abs() {
    return this._value < 0n ? this.negate() : this;
  }
  add(bigInteger) {
    return new BigInteger(this._value + bigInteger._value);
  }
  and(bigInteger) {
    return new BigInteger(this._value & bigInteger._value);
  }
  andNot(bigInteger) {
    return new BigInteger(this._value & ~bigInteger._value);
  }
  bitCount() {
    return bigIntBitCount(this._value);
  }
  bitLength() {
    return bigIntBitLength(this._value);
  }
  byteValue() {
    return Number(BigInt.asIntN(8, this._value));
  }
  clearBit(e) {
    return new BigInteger(this._value & ~(1n << BigInt(e)));
  }
  clone() {
    return new BigInteger(this._value);
  }
  compareTo(bigInteger) {
    return this._value < bigInteger._value ? -1 : this._value > bigInteger._value ? 1 : 0;
  }
  dispose() {
    let random = new Random();
    this.a = Array.from({ length: Math.max(1, this.a.length) }, () => random.nextByte() & BigInteger.DM);
    this._value = 0n;
    this.a.length = 0;
    this.t = 0;
    this.s = 0;
    random.dispose();
    Memory.gc();
  }
  divide(bigInteger) {
    return bigInteger._value === 0n ? BigInteger.ZERO : new BigInteger(this._value / bigInteger._value);
  }
  divideAndRemainder(bigInteger) {
    return bigInteger._value === 0n
      ? [BigInteger.ZERO, BigInteger.ZERO]
      : [new BigInteger(this._value / bigInteger._value), new BigInteger(this._value % bigInteger._value)];
  }
  equals(bigInteger) {
    return this._value === bigInteger._value;
  }
  flipBit(e) {
    return new BigInteger(this._value ^ (1n << BigInt(e)));
  }
  fromRadix(e, t = 10) {
    this.setValue(parseBigIntRadix(e, t));
  }
  gcd(bigInteger) {
    return new BigInteger(bigIntGcd(this._value, bigInteger._value));
  }
  getLowestSetBit() {
    return this._value === 0n ? -1 : bigIntLowestSetBit(this._value & -this._value);
  }
  intValue() {
    return Number(BigInt.asIntN(32, this._value));
  }
  isEven() {
    return (this._value & 1n) === 0n;
  }
  isProbablePrime(e) {
    let t = this._value < 0n ? -this._value : this._value;
    if (t < 2n) return false;
    for (let o of BigInteger.lowprimes) {
      let d = BigInt(o);
      if (t === d) return true;
      if (t % d === 0n) return false;
    }
    if ((t & 1n) === 0n) return false;
    let r = t - 1n;
    let a = r;
    let s = 0;
    for (; (a & 1n) === 0n;) {
      a >>= 1n;
      s++;
    }
    for (let i = 0; i < Math.min(BigInteger.lowprimes.length, Math.max(1, (e + 1) >> 1)); i++) {
      let d = BigInt(BigInteger.lowprimes[i] ?? 2);
      if (d >= t) continue;
      let c = bigIntModPow(d, a, t);
      if (c === 1n || c === r) continue;
      let f = true;
      for (let j = 1; j < s; j++) {
        c = bigIntModPow(c, 2n, t);
        if (c === r) {
          f = false;
          break;
        }
        if (c === 1n) return false;
      }
      if (f) return false;
    }
    return true;
  }
  max(bigInteger) {
    return this.compareTo(bigInteger) > 0 ? this : bigInteger;
  }
  min(bigInteger) {
    return this.compareTo(bigInteger) < 0 ? this : bigInteger;
  }
  mod(bigInteger) {
    let t = bigInteger._value < 0n ? -bigInteger._value : bigInteger._value;
    if (t === 0n) return BigInteger.ZERO;
    let r = this._value % t;
    if (r < 0n) {
      r += t;
    }
    return new BigInteger(r);
  }
  modInverse(bigInteger) {
    let t = bigInteger._value < 0n ? -bigInteger._value : bigInteger._value;
    if (t === 0n) return BigInteger.ZERO;
    let { gcd: r, x: a } = bigIntExtendedGcd(((this._value % t) + t) % t, t);
    return r !== 1n ? BigInteger.ZERO : new BigInteger(((a % t) + t) % t);
  }
  modPow(e, t) {
    let r = t._value < 0n ? -t._value : t._value;
    return e._value <= 0n
      ? BigInteger.ONE
      : r === 0n
        ? BigInteger.ZERO
        : new BigInteger(bigIntModPow(this._value, e._value, r));
  }
  modPowInt(e, bigInteger) {
    return this.modPow(new BigInteger(e), bigInteger);
  }
  multiply(bigInteger) {
    return new BigInteger(this._value * bigInteger._value);
  }
  negate() {
    return new BigInteger(-this._value);
  }
  not() {
    return new BigInteger(~this._value);
  }
  or(bigInteger) {
    return new BigInteger(this._value | bigInteger._value);
  }
  pow(e) {
    return e < 1 ? BigInteger.ONE : new BigInteger(this._value ** BigInt(e));
  }
  primify(e, t) {
    let r = Math.max(2, e | 0);
    let a = (this._value < 0n ? -this._value : this._value) | (1n << BigInt(r - 1)) | 1n;
    for (;;) {
      this.setValue(a);
      if (this.bitLength() <= r && this.isProbablePrime(t)) return;
      a += 2n;
      if (bigIntBitLength(a) > r) {
        a -= 1n << BigInt(r - 1);
      }
    }
  }
  remainder(bigInteger) {
    return bigInteger._value === 0n ? BigInteger.ZERO : new BigInteger(this._value % bigInteger._value);
  }
  setBit(e) {
    return new BigInteger(this._value | (1n << BigInt(e)));
  }
  shiftLeft(e) {
    return e < 0 ? this.shiftRight(-e) : new BigInteger(this._value << BigInt(e));
  }
  shiftRight(e) {
    return e < 0 ? this.shiftLeft(-e) : new BigInteger(this._value >> BigInt(e));
  }
  shortValue() {
    return Number(BigInt.asIntN(16, this._value));
  }
  sigNum() {
    return this._value < 0n ? -1 : this._value > 0n ? 1 : 0;
  }
  subtract(bigInteger) {
    return new BigInteger(this._value - bigInteger._value);
  }
  testBit(e) {
    return e >= 0 && (this._value & (1n << BigInt(e))) !== 0n;
  }
  toArray(e) {
    if (this._value === 0n) return 0;
    let t = this._value >= 0n ? bigIntMagnitudeToBytes(this._value) : bigIntToSignedBytes(this._value);
    for (let r of t) e.writeByte(r);
    return t.length;
  }
  toByteArray() {
    let e = ByteArray.fromBytesCopy(bigIntToSignedBytes(this._value));
    e.position = 0;
    return e;
  }
  toRadix(e = 10) {
    return this.sigNum() === 0 || e < 2 || e > 32 ? "0" : this._value.toString(e);
  }
  toString(e = 16) {
    return e < 2 || e > 36 ? this.toRadix(e) : this._value.toString(e);
  }
  valueOf() {
    return Number(this._value);
  }
  xor(bigInteger) {
    return new BigInteger(this._value ^ bigInteger._value);
  }
  setValue(value) {
    this._value = value;
    this.sync();
  }
  sync() {
    let e = bigIntToSignedBytes(this._value);
    let t = [];
    let r = 0;
    let a = 0;
    let s = 0;
    for (let i = e.length - 1; i >= 0; i--) {
      let c = e[i] ?? 0;
      if (s === 0) {
        t[r++] = c;
      } else {
        if (s + 8 > BigInteger.DB) {
          t[r - 1] = (t[r - 1] ?? 0) | ((c & ((1 << (BigInteger.DB - s)) - 1)) << s);
          t[r++] = c >> (BigInteger.DB - s);
        } else {
          t[r - 1] = (t[r - 1] ?? 0) | (c << s);
        }
      }
      s += 8;
      if (s >= BigInteger.DB) {
        s -= BigInteger.DB;
      }
    }
    if ((e[0] & 128) === 128) {
      a = -1;
      if (s > 0) {
        t[r - 1] = (t[r - 1] ?? 0) | (((1 << (BigInteger.DB - s)) - 1) << s);
      }
    }
    let o = a & BigInteger.DM;
    for (; r > 0 && (t[r - 1] ?? 0) === o;) r--;
    this.a = t.slice(0, r);
    this.t = r;
    this.s = a;
  }
};
