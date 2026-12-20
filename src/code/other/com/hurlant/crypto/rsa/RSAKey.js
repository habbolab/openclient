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
  constructor(e, t, r = null, a = null, s = null, o = null, d = null, c = null) {
    let f = __hce;
    let l = {
      ZWVDG: __name(function (b, _) {
        return b != _;
      }, "ZWVDG"),
    };
    this.n = e ?? new BigInteger(0);
    this.e = t;
    this.d = r ?? new BigInteger(0);
    this.p = a ?? new BigInteger(0);
    this.q = s ?? new BigInteger(0);
    this.dmp1 = o ?? new BigInteger(0);
    this.dmq1 = d ?? new BigInteger(0);
    this.coeff = c ?? new BigInteger(0);
    this.canEncrypt = e != null && t !== 0;
    this.canDecrypt = this.canEncrypt && l.ZWVDG(r, null);
  }
  static parsePublicKey(e, t) {
    let r = __hce;
    return new RSAKey(new BigInteger(e, 16, true), Number.parseInt(t, 16));
  }
  static parsePrivateKey(e, t, r, a = null, s = null, o = null, d = null, c = null) {
    let f = __hce;
    let l = {
      GBaKh: __name(function (b, _) {
        return b ?? _;
      }, "GBaKh"),
    };
    return a == null
      ? new RSAKey(new BigInteger(e, 16, true), Number.parseInt(t, 16), new BigInteger(r, 16, true))
      : new RSAKey(
          new BigInteger(e, 16, true),
          Number.parseInt(t, 16),
          new BigInteger(r, 16, true),
          new BigInteger(a, 16, true),
          new BigInteger(s, 16, true),
          new BigInteger(l.GBaKh(o, "0"), 16, true),
          new BigInteger(d ?? "0", 16, true),
          new BigInteger(c ?? "0", 16, true),
        );
  }
  static generate(e, t) {
    let r = __hce;
    let a = {
      nlVwa: __name(function (f, l) {
        return f !== l;
      }, "nlVwa"),
    };
    let random = new Random();
    let o = e >> 1;
    let rsaKey = new RSAKey(null, 0);
    let bigInteger = new BigInteger(t, 16, true);
    for (rsaKey.e = Number.parseInt(t, 16); ;) {
      do rsaKey.p = RSAKey.bigRandom(e - o, random);
      while (
        rsaKey.p.subtract(BigInteger.ONE).gcd(bigInteger).compareTo(BigInteger.ONE) !== 0 ||
        !rsaKey.p.isProbablePrime(10)
      );
      do rsaKey.q = RSAKey.bigRandom(o, random);
      while (
        rsaKey.q.subtract(BigInteger.ONE).gcd(bigInteger).compareTo(BigInteger.ONE) !== 0 ||
        !rsaKey.q.isProbablePrime(10)
      );
      if (rsaKey.p.compareTo(rsaKey.q) <= 0) {
        [rsaKey.p, rsaKey.q] = [rsaKey.q, rsaKey.p];
      }
      let f = rsaKey.p.subtract(BigInteger.ONE);
      let l = rsaKey.q.subtract(BigInteger.ONE);
      let b = f.multiply(l);
      if (!a.nlVwa(b.gcd(bigInteger).compareTo(BigInteger.ONE), 0)) {
        rsaKey.n = rsaKey.p.multiply(rsaKey.q);
        rsaKey.d = bigInteger.modInverse(b);
        rsaKey.dmp1 = rsaKey.d.mod(f);
        rsaKey.dmq1 = rsaKey.d.mod(l);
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
  encrypt(e, t, r, callback = null) {
    let s = __hce;
    this.encryptBlocks((o) => this.doPublic(o), e, t, r, callback ?? this.pkcs1pad.bind(this), 2);
  }
  decrypt(e, t, r, callback = null) {
    let s = __hce;
    this.decryptBlocks((o) => this.doPrivate2(o), e, t, r, callback ?? this.pkcs1unpad.bind(this), 2);
  }
  sign(e, t, r, callback = null) {
    let s = __hce;
    this.encryptBlocks((o) => this.doPrivate2(o), e, t, r, callback ?? this.pkcs1pad.bind(this), 1);
  }
  verify(e, t, r, callback = null) {
    let s = __hce;
    this.decryptBlocks((o) => this.doPublic(o), e, t, r, callback ?? this.pkcs1unpad.bind(this), 1);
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
    let t =
      "N=" +
      this.n.toString(16) +
      "\nE=" +
      this.e.toString(16) +
      `
`;
    if (this.canDecrypt) {
      t +=
        "D=" +
        this.d.toString(16) +
        `
`;
      if (this.p.sigNum() !== 0 && this.q.sigNum() !== 0) {
        t +=
          "P=" +
          this.p.toString(16) +
          "\nQ=" +
          this.q.toString(16) +
          `
`;
        t +=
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
    return t;
  }
  static bigRandom(e, random) {
    let r = __hce;
    if (e < 2) return BigInteger.nbv(1);
    let byteArray = new ByteArray();
    random.nextBytes(byteArray, e >> 3);
    byteArray.position = 0;
    let bigInteger = new BigInteger(byteArray, 0, true);
    bigInteger.primify(e, 1);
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
    let a = bigInteger.mod(this.p).modPow(this.dmp1, this.p);
    let s = bigInteger.mod(this.q).modPow(this.dmq1, this.q);
    for (; r.isbay(a.compareTo(s), 0);) a = a.add(this.p);
    return a.subtract(s).multiply(this.coeff).mod(this.p).multiply(this.q).add(s);
  }
  doPrivate(bigInteger) {
    let t = __hce;
    let r = {
      azMNe: __name(function (o, d) {
        return o < d;
      }, "azMNe"),
    };
    if (this.p.sigNum() === 0 || this.q.sigNum() === 0) return bigInteger.modPow(this.d, this.n);
    let a = bigInteger.mod(this.p).modPow(this.dmp1, this.p);
    let s = bigInteger.mod(this.q).modPow(this.dmq1, this.q);
    for (; r.azMNe(a.compareTo(s), 0);) a = a.add(this.p);
    return a.subtract(s).multiply(this.coeff).mod(this.p).multiply(this.q).add(s);
  }
  encryptBlocks(e, t, r, a, s, o) {
    let d = __hce;
    let c = {
      UeUML: __name(function (b, _) {
        return b - _;
      }, "UeUML"),
      VOPjR: __name(function (b, _) {
        return b / _;
      }, "VOPjR"),
    };
    if (t.position >= t.length) {
      t.position = 0;
    }
    let blockSize = this.getBlockSize();
    let l = t.position + a;
    for (; t.position < l;) {
      let bigInteger = new BigInteger(s(t, l, blockSize, o), blockSize, true);
      let _ = e(bigInteger);
      for (let j = c.UeUML(blockSize, Math.ceil(c.VOPjR(_.bitLength(), 8))); j > 0; j--) r.writeByte(0);
      _.toArray(r);
    }
  }
  decryptBlocks(e, t, r, a, s, o) {
    let d = __hce;
    let c = {
      XXdTT: __name(function (b, _) {
        return b + _;
      }, "XXdTT"),
      EYZTq: __name(function (b, _, u, p) {
        return b(_, u, p);
      }, "EYZTq"),
    };
    if (t.position >= t.length) {
      t.position = 0;
    }
    let blockSize = this.getBlockSize();
    let l = c.XXdTT(t.position, a);
    for (; t.position < l;) {
      let bigInteger = new BigInteger(t, blockSize, true);
      let _ = e(bigInteger);
      let u = c.EYZTq(s, _, blockSize, o);
      if (u == null) throw new TLSError("Decrypt error - padding function returned null!", TLSError.decode_error);
      r.writeBytes(u);
    }
  }
  pkcs1pad(e, t, r, a = 2) {
    let s = __hce;
    let o = {
      pWkim: __name(function (_, u) {
        return _ + u;
      }, "pWkim"),
    };
    let uint8Array = new Uint8Array(r);
    let c = e.toUint8Array();
    let position = e.position;
    let l = Math.min(t, e.length, o.pWkim(position, r) - 11);
    e.position = l;
    let b = r;
    for (let _ = l - 1; _ >= position && b > 11; _--) uint8Array[--b] = c[_] ?? 0;
    uint8Array[--b] = 0;
    if (a === 2) {
      let random = new Random();
      for (; b > 2;) {
        let u = 0;
        do u = random.nextByte();
        while (u === 0);
        uint8Array[--b] = u;
      }
      random.dispose();
    } else for (; b > 2;) uint8Array[--b] = 255;
    uint8Array[--b] = a;
    uint8Array[--b] = 0;
    return ByteArray.fromBytesCopy(uint8Array);
  }
  pkcs1unpad(bigInteger, t, r = 2) {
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
    let d = byteArray.toUint8Array();
    let c = 0;
    for (; c < d.length && (d[c] ?? 0) === 0;) c++;
    if (s.uUqXc(d.length, c) !== t - 1 || (d[c] ?? 0) !== r) return null;
    for (c++; (d[c] ?? 0) !== 0;) if ((c++, s.liFpr(c, d.length))) return null;
    return ByteArray.fromBytesCopy(d.slice(s.hZdOn(c, 1)));
  }
};
