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
  constructor(value = null, radix = 0, unsigned = false) {
    if (typeof value == "string") {
      let trimmedValue = value.trim();
      this.setValue(
        (radix === 0 || radix === 16) && !trimmedValue.startsWith("-")
          ? bigIntFromBytes(Hex.toArray(value).toUint8Array(), unsigned)
          : parseBigIntRadix(value, radix || 10),
      );
      return;
    }
    if (value instanceof ByteArray) {
      let byteCount = radix || value.length - value.position;
      let bytes = value.readBytes(byteCount);
      this.setValue(bytes instanceof ByteArray ? bigIntFromBytes(bytes.toUint8Array(), unsigned) : 0n);
      return;
    }
    if (typeof value == "bigint") {
      this.setValue(value);
      return;
    }
    if (typeof value == "number") {
      this.setValue(BigInt(Math.trunc(value)));
      return;
    }
    this.sync();
  }
  static nbv(value) {
    return new BigInteger(value);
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
  clearBit(index) {
    return new BigInteger(this._value & ~(1n << BigInt(index)));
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
  flipBit(index) {
    return new BigInteger(this._value ^ (1n << BigInt(index)));
  }
  fromRadix(text, radix = 10) {
    this.setValue(parseBigIntRadix(text, radix));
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
  isProbablePrime(certainty) {
    let magnitude = this._value < 0n ? -this._value : this._value;
    if (magnitude < 2n) return false;
    for (let prime of BigInteger.lowprimes) {
      let smallPrime = BigInt(prime);
      if (magnitude === smallPrime) return true;
      if (magnitude % smallPrime === 0n) return false;
    }
    if ((magnitude & 1n) === 0n) return false;
    let nMinusOne = magnitude - 1n;
    let oddPart = nMinusOne;
    let twoPower = 0;
    for (; (oddPart & 1n) === 0n;) {
      oddPart >>= 1n;
      twoPower++;
    }
    for (let i = 0; i < Math.min(BigInteger.lowprimes.length, Math.max(1, (certainty + 1) >> 1)); i++) {
      let witness = BigInt(BigInteger.lowprimes[i] ?? 2);
      if (witness >= magnitude) continue;
      let witnessPower = bigIntModPow(witness, oddPart, magnitude);
      if (witnessPower === 1n || witnessPower === nMinusOne) continue;
      let composite = true;
      for (let j = 1; j < twoPower; j++) {
        witnessPower = bigIntModPow(witnessPower, 2n, magnitude);
        if (witnessPower === nMinusOne) {
          composite = false;
          break;
        }
        if (witnessPower === 1n) return false;
      }
      if (composite) return false;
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
    let modulus = bigInteger._value < 0n ? -bigInteger._value : bigInteger._value;
    if (modulus === 0n) return BigInteger.ZERO;
    let remainder = this._value % modulus;
    if (remainder < 0n) {
      remainder += modulus;
    }
    return new BigInteger(remainder);
  }
  modInverse(bigInteger) {
    let modulus = bigInteger._value < 0n ? -bigInteger._value : bigInteger._value;
    if (modulus === 0n) return BigInteger.ZERO;
    let { gcd, x: coefficient } = bigIntExtendedGcd(((this._value % modulus) + modulus) % modulus, modulus);
    return gcd !== 1n ? BigInteger.ZERO : new BigInteger(((coefficient % modulus) + modulus) % modulus);
  }
  modPow(exponent, modulus) {
    let absModulus = modulus._value < 0n ? -modulus._value : modulus._value;
    return exponent._value <= 0n
      ? BigInteger.ONE
      : absModulus === 0n
        ? BigInteger.ZERO
        : new BigInteger(bigIntModPow(this._value, exponent._value, absModulus));
  }
  modPowInt(exponent, bigInteger) {
    return this.modPow(new BigInteger(exponent), bigInteger);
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
  pow(exponent) {
    return exponent < 1 ? BigInteger.ONE : new BigInteger(this._value ** BigInt(exponent));
  }
  primify(bits, certainty) {
    let targetBits = Math.max(2, bits | 0);
    let candidate = (this._value < 0n ? -this._value : this._value) | (1n << BigInt(targetBits - 1)) | 1n;
    for (;;) {
      this.setValue(candidate);
      if (this.bitLength() <= targetBits && this.isProbablePrime(certainty)) return;
      candidate += 2n;
      if (bigIntBitLength(candidate) > targetBits) {
        candidate -= 1n << BigInt(targetBits - 1);
      }
    }
  }
  remainder(bigInteger) {
    return bigInteger._value === 0n ? BigInteger.ZERO : new BigInteger(this._value % bigInteger._value);
  }
  setBit(index) {
    return new BigInteger(this._value | (1n << BigInt(index)));
  }
  shiftLeft(count) {
    return count < 0 ? this.shiftRight(-count) : new BigInteger(this._value << BigInt(count));
  }
  shiftRight(count) {
    return count < 0 ? this.shiftLeft(-count) : new BigInteger(this._value >> BigInt(count));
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
  testBit(index) {
    return index >= 0 && (this._value & (1n << BigInt(index))) !== 0n;
  }
  toArray(output) {
    if (this._value === 0n) return 0;
    let bytes = this._value >= 0n ? bigIntMagnitudeToBytes(this._value) : bigIntToSignedBytes(this._value);
    for (let byte of bytes) output.writeByte(byte);
    return bytes.length;
  }
  toByteArray() {
    let byteArray = ByteArray.fromBytesCopy(bigIntToSignedBytes(this._value));
    byteArray.position = 0;
    return byteArray;
  }
  toRadix(radix = 10) {
    return this.sigNum() === 0 || radix < 2 || radix > 32 ? "0" : this._value.toString(radix);
  }
  toString(radix = 16) {
    return radix < 2 || radix > 36 ? this.toRadix(radix) : this._value.toString(radix);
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
    let bytes = bigIntToSignedBytes(this._value);
    let digits = [];
    let digitCount = 0;
    let sign = 0;
    let bitOffset = 0;
    for (let i = bytes.length - 1; i >= 0; i--) {
      let byte = bytes[i] ?? 0;
      if (bitOffset === 0) {
        digits[digitCount++] = byte;
      } else {
        if (bitOffset + 8 > BigInteger.DB) {
          digits[digitCount - 1] =
            (digits[digitCount - 1] ?? 0) | ((byte & ((1 << (BigInteger.DB - bitOffset)) - 1)) << bitOffset);
          digits[digitCount++] = byte >> (BigInteger.DB - bitOffset);
        } else {
          digits[digitCount - 1] = (digits[digitCount - 1] ?? 0) | (byte << bitOffset);
        }
      }
      bitOffset += 8;
      if (bitOffset >= BigInteger.DB) {
        bitOffset -= BigInteger.DB;
      }
    }
    if ((bytes[0] & 128) === 128) {
      sign = -1;
      if (bitOffset > 0) {
        digits[digitCount - 1] =
          (digits[digitCount - 1] ?? 0) | (((1 << (BigInteger.DB - bitOffset)) - 1) << bitOffset);
      }
    }
    let signDigits = sign & BigInteger.DM;
    for (; digitCount > 0 && (digits[digitCount - 1] ?? 0) === signDigits;) digitCount--;
    this.a = digits.slice(0, digitCount);
    this.t = digitCount;
    this.s = sign;
  }
};
