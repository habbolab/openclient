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
    let f = __hce;
    let l = {
      ZWVDG: __name(function (b, _) {
        return b != _;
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
    this.canDecrypt = this.canEncrypt && l.ZWVDG(privateExponent, null);
  }
  static parsePublicKey(modulus, exponent) {
    let r = __hce;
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
    let f = __hce;
    let l = {
      GBaKh: __name(function (b, _) {
        return b ?? _;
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
          new BigInteger(l.GBaKh(exponentP, "0"), 16, true),
          new BigInteger(exponentQ ?? "0", 16, true),
          new BigInteger(coefficient ?? "0", 16, true),
        );
  }
  static generate(bits, exponent) {
    let r = __hce;
    let a = {
      nlVwa: __name(function (f, l) {
        return f !== l;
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
      if (!a.nlVwa(phi.gcd(bigInteger).compareTo(BigInteger.ONE), 0)) {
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
    let e = __hce;
    return Math.ceil(this.n.bitLength() / 8);
  }
  dispose() {
    let e = __hce;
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
    let s = __hce;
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
    let s = __hce;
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
    let s = __hce;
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
    let s = __hce;
    this.decryptBlocks(
      (block) => this.doPublic(block),
      source,
      destination,
      length,
      callback ?? this.pkcs1unpad.bind(this),
      1,
    );
  }
  rawpad(e, t, r, a = 0) {
    return e;
  }
  rawunpad(bigInteger, t, r = 0) {
    return bigInteger.toByteArray();
  }
  toString() {
    let e = __hce;
    return { hQBgm: "rsa" }.hQBgm;
  }
  dump() {
    let e = __hce;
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
    let r = __hce;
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
    let t = __hce;
    let r = {
      fekYy: __name(function (o, d) {
        return o === d;
      }, "fekYy"),
      isbay: __name(function (o, d) {
        return o < d;
      }, "isbay"),
    };
    if (r.fekYy(this.p.sigNum(), 0) && this.q.sigNum() === 0) return bigInteger.modPow(this.d, this.n);
    let mp = bigInteger.mod(this.p).modPow(this.dmp1, this.p);
    let mq = bigInteger.mod(this.q).modPow(this.dmq1, this.q);
    for (; r.isbay(mp.compareTo(mq), 0);) mp = mp.add(this.p);
    return mp.subtract(mq).multiply(this.coeff).mod(this.p).multiply(this.q).add(mq);
  }
  doPrivate(bigInteger) {
    let t = __hce;
    let r = {
      azMNe: __name(function (o, d) {
        return o < d;
      }, "azMNe"),
    };
    if (this.p.sigNum() === 0 || this.q.sigNum() === 0) return bigInteger.modPow(this.d, this.n);
    let mp = bigInteger.mod(this.p).modPow(this.dmp1, this.p);
    let mq = bigInteger.mod(this.q).modPow(this.dmq1, this.q);
    for (; r.azMNe(mp.compareTo(mq), 0);) mp = mp.add(this.p);
    return mp.subtract(mq).multiply(this.coeff).mod(this.p).multiply(this.q).add(mq);
  }
  encryptBlocks(transform, source, destination, length, padFunction, padType) {
    let d = __hce;
    let c = {
      UeUML: __name(function (b, _) {
        return b - _;
      }, "UeUML"),
      VOPjR: __name(function (b, _) {
        return b / _;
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
      for (let j = c.UeUML(blockSize, Math.ceil(c.VOPjR(result.bitLength(), 8))); j > 0; j--) destination.writeByte(0);
      result.toArray(destination);
    }
  }
  decryptBlocks(transform, source, destination, length, unpadFunction, padType) {
    let d = __hce;
    let c = {
      XXdTT: __name(function (b, _) {
        return b + _;
      }, "XXdTT"),
      EYZTq: __name(function (b, _, u, p) {
        return b(_, u, p);
      }, "EYZTq"),
    };
    if (source.position >= source.length) {
      source.position = 0;
    }
    let blockSize = this.getBlockSize();
    let end = c.XXdTT(source.position, length);
    for (; source.position < end;) {
      let bigInteger = new BigInteger(source, blockSize, true);
      let result = transform(bigInteger);
      let plain = c.EYZTq(unpadFunction, result, blockSize, padType);
      if (plain == null) throw new TLSError("Decrypt error - padding function returned null!", TLSError.decode_error);
      destination.writeBytes(plain);
    }
  }
  pkcs1pad(source, end, blockSize, padType = 2) {
    let s = __hce;
    let o = {
      pWkim: __name(function (_, u) {
        return _ + u;
      }, "pWkim"),
    };
    let uint8Array = new Uint8Array(blockSize);
    let sourceBytes = source.toUint8Array();
    let position = source.position;
    let limit = Math.min(end, source.length, o.pWkim(position, blockSize) - 11);
    source.position = limit;
    let index = blockSize;
    for (let _ = limit - 1; _ >= position && index > 11; _--) uint8Array[--index] = sourceBytes[_] ?? 0;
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
    let a = __hce;
    let s = {
      uUqXc: __name(function (f, l) {
        return f - l;
      }, "uUqXc"),
      liFpr: __name(function (f, l) {
        return f >= l;
      }, "liFpr"),
      hZdOn: __name(function (f, l) {
        return f + l;
      }, "hZdOn"),
    };
    let byteArray = new ByteArray();
    bigInteger.toArray(byteArray);
    let bytes = byteArray.toUint8Array();
    let index = 0;
    for (; index < bytes.length && (bytes[index] ?? 0) === 0;) index++;
    if (s.uUqXc(bytes.length, index) !== blockSize - 1 || (bytes[index] ?? 0) !== padType) return null;
    for (index++; (bytes[index] ?? 0) !== 0;) if ((index++, s.liFpr(index, bytes.length))) return null;
    return ByteArray.fromBytesCopy(bytes.slice(s.hZdOn(index, 1)));
  }
};
