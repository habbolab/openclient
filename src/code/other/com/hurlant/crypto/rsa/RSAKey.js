var RSAKey = class RSAKey {
  static {
    __name(this, "RSAKey");
  }
  coeff;
  d;
  dmp1;
  dmq1;
  e;
  n;
  p;
  q;
  canDecrypt;
  canEncrypt;
  constructor(
    modulus,
    exponent,
    privateExponent = null,
    primeP = null,
    primeQ = null,
    exponentP = null,
    exponentQ = null,
    coefficient = null,
  ) {
    let decodeString = __hce;
    let helpers = {
      ZWVDG: __name(function (left, right) {
        return left != right;
      }, "ZWVDG"),
    };
    this.n = modulus ?? new BigInteger(0);
    this.e = exponent;
    this.d = privateExponent ?? new BigInteger(0);
    this.p = primeP ?? new BigInteger(0);
    this.q = primeQ ?? new BigInteger(0);
    this.dmp1 = exponentP ?? new BigInteger(0);
    this.dmq1 = exponentQ ?? new BigInteger(0);
    this.coeff = coefficient ?? new BigInteger(0);
    this.canEncrypt = modulus != null && exponent !== 0;
    this.canDecrypt = this.canEncrypt && helpers.ZWVDG(privateExponent, null);
  }
  static parsePublicKey(modulus, exponent) {
    let decodeString = __hce;
    return new RSAKey(new BigInteger(modulus, 16, true), Number.parseInt(exponent, 16));
  }
  static parsePrivateKey(
    modulus,
    exponent,
    privateExponent,
    primeP = null,
    primeQ = null,
    exponentP = null,
    exponentQ = null,
    coefficient = null,
  ) {
    let decodeString = __hce;
    let helpers = {
      GBaKh: __name(function (left, right) {
        return left ?? right;
      }, "GBaKh"),
    };
    return primeP == null
      ? new RSAKey(
          new BigInteger(modulus, 16, true),
          Number.parseInt(exponent, 16),
          new BigInteger(privateExponent, 16, true),
        )
      : new RSAKey(
          new BigInteger(modulus, 16, true),
          Number.parseInt(exponent, 16),
          new BigInteger(privateExponent, 16, true),
          new BigInteger(primeP, 16, true),
          new BigInteger(primeQ, 16, true),
          new BigInteger(helpers.GBaKh(exponentP, "0"), 16, true),
          new BigInteger(exponentQ ?? "0", 16, true),
          new BigInteger(coefficient ?? "0", 16, true),
        );
  }
  static generate(bits, exponent) {
    let decodeString = __hce;
    let helpers = {
      nlVwa: __name(function (left, right) {
        return left !== right;
      }, "nlVwa"),
    };
    let random = new Random();
    let qBits = bits >> 1;
    let rsaKey = new RSAKey(null, 0);
    let bigInteger = new BigInteger(exponent, 16, true);
    for (rsaKey.e = Number.parseInt(exponent, 16); ;) {
      do rsaKey.p = RSAKey.bigRandom(bits - qBits, random);
      while (
        rsaKey.p.subtract(BigInteger.ONE).gcd(bigInteger).compareTo(BigInteger.ONE) !== 0 ||
        !rsaKey.p.isProbablePrime(10)
      );
      do rsaKey.q = RSAKey.bigRandom(qBits, random);
      while (
        rsaKey.q.subtract(BigInteger.ONE).gcd(bigInteger).compareTo(BigInteger.ONE) !== 0 ||
        !rsaKey.q.isProbablePrime(10)
      );
      if (rsaKey.p.compareTo(rsaKey.q) <= 0) {
        [rsaKey.p, rsaKey.q] = [rsaKey.q, rsaKey.p];
      }
      let pMinusOne = rsaKey.p.subtract(BigInteger.ONE);
      let qMinusOne = rsaKey.q.subtract(BigInteger.ONE);
      let phi = pMinusOne.multiply(qMinusOne);
      if (!helpers.nlVwa(phi.gcd(bigInteger).compareTo(BigInteger.ONE), 0)) {
        rsaKey.n = rsaKey.p.multiply(rsaKey.q);
        rsaKey.d = bigInteger.modInverse(phi);
        rsaKey.dmp1 = rsaKey.d.mod(pMinusOne);
        rsaKey.dmq1 = rsaKey.d.mod(qMinusOne);
        rsaKey.coeff = rsaKey.q.modInverse(rsaKey.p);
        rsaKey.canEncrypt = true;
        rsaKey.canDecrypt = true;
        return rsaKey;
      }
    }
  }
  getBlockSize() {
    let decodeString = __hce;
    return Math.ceil(this.n.bitLength() / 8);
  }
  dispose() {
    let decodeString = __hce;
    this.e = 0;
    this.n.dispose();
    this.d.dispose();
    this.p.dispose();
    this.q.dispose();
    this.dmp1.dispose();
    this.dmq1.dispose();
    this.coeff.dispose();
    this.canEncrypt = false;
    this.canDecrypt = false;
  }
  encrypt(source, destination, length, callback = null) {
    let decodeString = __hce;
    this.encryptBlocks(
      (block) => this.doPublic(block),
      source,
      destination,
      length,
      callback ?? this.pkcs1pad.bind(this),
      2,
    );
  }
  decrypt(source, destination, length, callback = null) {
    let decodeString = __hce;
    this.decryptBlocks(
      (block) => this.doPrivate2(block),
      source,
      destination,
      length,
      callback ?? this.pkcs1unpad.bind(this),
      2,
    );
  }
  sign(source, destination, length, callback = null) {
    let decodeString = __hce;
    this.encryptBlocks(
      (block) => this.doPrivate2(block),
      source,
      destination,
      length,
      callback ?? this.pkcs1pad.bind(this),
      1,
    );
  }
  verify(source, destination, length, callback = null) {
    let decodeString = __hce;
    this.decryptBlocks(
      (block) => this.doPublic(block),
      source,
      destination,
      length,
      callback ?? this.pkcs1unpad.bind(this),
      1,
    );
  }
  rawpad(bigInteger, end, blockSize, padType = 0) {
    return bigInteger;
  }
  rawunpad(bigInteger, blockSize, padType = 0) {
    return bigInteger.toByteArray();
  }
  toString() {
    let decodeString = __hce;
    return { hQBgm: "rsa" }.hQBgm;
  }
  dump() {
    let decodeString = __hce;
    let text =
      "N=" +
      this.n.toString(16) +
      "\nE=" +
      this.e.toString(16) +
      `
`;
    if (this.canDecrypt) {
      text +=
        "D=" +
        this.d.toString(16) +
        `
`;
      if (this.p.sigNum() !== 0 && this.q.sigNum() !== 0) {
        text +=
          "P=" +
          this.p.toString(16) +
          "\nQ=" +
          this.q.toString(16) +
          `
`;
        text +=
          "DMP1=" +
          this.dmp1.toString(16) +
          "\nDMQ1=" +
          this.dmq1.toString(16) +
          "\nIQMP=" +
          this.coeff.toString(16) +
          `
`;
      }
    }
    return text;
  }
  static bigRandom(bits, random) {
    let decodeString = __hce;
    if (bits < 2) return BigInteger.nbv(1);
    let byteArray = new ByteArray();
    random.nextBytes(byteArray, bits >> 3);
    byteArray.position = 0;
    let bigInteger = new BigInteger(byteArray, 0, true);
    bigInteger.primify(bits, 1);
    return bigInteger;
  }
  doPublic(bigInteger) {
    return bigInteger.modPowInt(this.e, this.n);
  }
  doPrivate2(bigInteger) {
    let decodeString = __hce;
    let helpers = {
      fekYy: __name(function (left, right) {
        return left === right;
      }, "fekYy"),
      isbay: __name(function (left, right) {
        return left < right;
      }, "isbay"),
    };
    if (helpers.fekYy(this.p.sigNum(), 0) && this.q.sigNum() === 0) return bigInteger.modPow(this.d, this.n);
    let modP = bigInteger.mod(this.p).modPow(this.dmp1, this.p);
    let modQ = bigInteger.mod(this.q).modPow(this.dmq1, this.q);
    for (; helpers.isbay(modP.compareTo(modQ), 0);) modP = modP.add(this.p);
    return modP.subtract(modQ).multiply(this.coeff).mod(this.p).multiply(this.q).add(modQ);
  }
  doPrivate(bigInteger) {
    let decodeString = __hce;
    let helpers = {
      azMNe: __name(function (left, right) {
        return left < right;
      }, "azMNe"),
    };
    if (this.p.sigNum() === 0 || this.q.sigNum() === 0) return bigInteger.modPow(this.d, this.n);
    let modP = bigInteger.mod(this.p).modPow(this.dmp1, this.p);
    let modQ = bigInteger.mod(this.q).modPow(this.dmq1, this.q);
    for (; helpers.azMNe(modP.compareTo(modQ), 0);) modP = modP.add(this.p);
    return modP.subtract(modQ).multiply(this.coeff).mod(this.p).multiply(this.q).add(modQ);
  }
  encryptBlocks(transform, source, destination, length, padFunction, padType) {
    let decodeString = __hce;
    let helpers = {
      UeUML: __name(function (left, right) {
        return left - right;
      }, "UeUML"),
      VOPjR: __name(function (left, right) {
        return left / right;
      }, "VOPjR"),
    };
    if (source.position >= source.length) {
      source.position = 0;
    }
    let blockSize = this.getBlockSize();
    let end = source.position + length;
    for (; source.position < end;) {
      let bigInteger = new BigInteger(padFunction(source, end, blockSize, padType), blockSize, true);
      let result = transform(bigInteger);
      for (let j = helpers.UeUML(blockSize, Math.ceil(helpers.VOPjR(result.bitLength(), 8))); j > 0; j--)
        destination.writeByte(0);
      result.toArray(destination);
    }
  }
  decryptBlocks(transform, source, destination, length, unpadFunction, padType) {
    let decodeString = __hce;
    let helpers = {
      XXdTT: __name(function (left, right) {
        return left + right;
      }, "XXdTT"),
      EYZTq: __name(function (callee, block, blockSize, padType) {
        return callee(block, blockSize, padType);
      }, "EYZTq"),
    };
    if (source.position >= source.length) {
      source.position = 0;
    }
    let blockSize = this.getBlockSize();
    let end = helpers.XXdTT(source.position, length);
    for (; source.position < end;) {
      let bigInteger = new BigInteger(source, blockSize, true);
      let result = transform(bigInteger);
      let plain = helpers.EYZTq(unpadFunction, result, blockSize, padType);
      if (plain == null) throw new TLSError("Decrypt error - padding function returned null!", TLSError.decode_error);
      destination.writeBytes(plain);
    }
  }
  pkcs1pad(source, end, blockSize, padType = 2) {
    let decodeString = __hce;
    let helpers = {
      pWkim: __name(function (left, right) {
        return left + right;
      }, "pWkim"),
    };
    let uint8Array = new Uint8Array(blockSize);
    let sourceBytes = source.toUint8Array();
    let position = source.position;
    let limit = Math.min(end, source.length, helpers.pWkim(position, blockSize) - 11);
    source.position = limit;
    let index = blockSize;
    for (let sourceIndex = limit - 1; sourceIndex >= position && index > 11; sourceIndex--)
      uint8Array[--index] = sourceBytes[sourceIndex] ?? 0;
    uint8Array[--index] = 0;
    if (padType === 2) {
      let random = new Random();
      for (; index > 2;) {
        let randomByte = 0;
        do randomByte = random.nextByte();
        while (randomByte === 0);
        uint8Array[--index] = randomByte;
      }
      random.dispose();
    } else for (; index > 2;) uint8Array[--index] = 255;
    uint8Array[--index] = padType;
    uint8Array[--index] = 0;
    return ByteArray.fromBytesCopy(uint8Array);
  }
  pkcs1unpad(bigInteger, blockSize, padType = 2) {
    let decodeString = __hce;
    let helpers = {
      uUqXc: __name(function (left, right) {
        return left - right;
      }, "uUqXc"),
      liFpr: __name(function (left, right) {
        return left >= right;
      }, "liFpr"),
      hZdOn: __name(function (left, right) {
        return left + right;
      }, "hZdOn"),
    };
    let byteArray = new ByteArray();
    bigInteger.toArray(byteArray);
    let bytes = byteArray.toUint8Array();
    let index = 0;
    for (; index < bytes.length && (bytes[index] ?? 0) === 0;) index++;
    if (helpers.uUqXc(bytes.length, index) !== blockSize - 1 || (bytes[index] ?? 0) !== padType) return null;
    for (index++; (bytes[index] ?? 0) !== 0;) if ((index++, helpers.liFpr(index, bytes.length))) return null;
    return ByteArray.fromBytesCopy(bytes.slice(helpers.hZdOn(index, 1)));
  }
};
