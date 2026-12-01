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
    let f = lookupObfuscatedStringB;
    this.n = e ?? new BigInteger(0);
    this.e = t;
    this.d = r ?? new BigInteger(0);
    this.p = a ?? new BigInteger(0);
    this.q = s ?? new BigInteger(0);
    this.dmp1 = o ?? new BigInteger(0);
    this.dmq1 = d ?? new BigInteger(0);
    this.coeff = c ?? new BigInteger(0);
    this.canEncrypt = e != null && t !== 0;
    this.canDecrypt = this.canEncrypt && r != null;
  }
  static parsePublicKey(e, t) {
    let r = lookupObfuscatedStringB;
    return new RSAKey(new BigInteger(e, 16, true), Number.parseInt(t, 16));
  }
  static parsePrivateKey(e, t, r, a = null, s = null, o = null, d = null, c = null) {
    let f = lookupObfuscatedStringB;
    let l = {
      iVYHn: __name(function (b, _) {
        return b ?? _;
      }, "iVYHn"),
    };
    return a == null
      ? new RSAKey(new BigInteger(e, 16, true), Number.parseInt(t, 16), new BigInteger(r, 16, true))
      : new RSAKey(
          new BigInteger(e, 16, true),
          Number.parseInt(t, 16),
          new BigInteger(r, 16, true),
          new BigInteger(a, 16, true),
          new BigInteger(s, 16, true),
          new BigInteger(l.iVYHn(o, "0"), 16, true),
          new BigInteger(d ?? "0", 16, true),
          new BigInteger(c ?? "0", 16, true),
        );
  }
  static generate(e, t) {
    let r = lookupObfuscatedStringB;
    let a = {
      rLBxa: __name(function (f, l) {
        return f >> l;
      }, "rLBxa"),
    };
    let s = new Random();
    let o = a.rLBxa(e, 1);
    let d = new RSAKey(null, 0);
    let c = new BigInteger(t, 16, true);
    for (d.e = Number.parseInt(t, 16); ;) {
      do d.p = RSAKey.bigRandom(e - o, s);
      while (d.p.subtract(BigInteger.ONE).gcd(c).compareTo(BigInteger.ONE) !== 0 || !d.p.isProbablePrime(10));
      do d.q = RSAKey.bigRandom(o, s);
      while (d.q.subtract(BigInteger.ONE).gcd(c).compareTo(BigInteger.ONE) !== 0 || !d.q.isProbablePrime(10));
      if (d.p.compareTo(d.q) <= 0) {
        [d.p, d.q] = [d.q, d.p];
      }
      let f = d.p.subtract(BigInteger.ONE);
      let l = d.q.subtract(BigInteger.ONE);
      let b = f.multiply(l);
      if (b.gcd(c).compareTo(BigInteger.ONE) === 0) {
        d.n = d.p.multiply(d.q);
        d.d = c.modInverse(b);
        d.dmp1 = d.d.mod(f);
        d.dmq1 = d.d.mod(l);
        d.coeff = d.q.modInverse(d.p);
        d.canEncrypt = true;
        d.canDecrypt = true;
        return d;
      }
    }
  }
  getBlockSize() {
    let e = lookupObfuscatedStringB;
    let t = {
      yPrCw: __name(function (r, a) {
        return r / a;
      }, "yPrCw"),
    };
    return Math.ceil(t.yPrCw(this.n.bitLength(), 8));
  }
  dispose() {
    let e = lookupObfuscatedStringB;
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
  encrypt(e, t, r, a = null) {
    let s = lookupObfuscatedStringB;
    this.encryptBlocks((o) => this.doPublic(o), e, t, r, a ?? this.pkcs1pad.bind(this), 2);
  }
  decrypt(e, t, r, a = null) {
    let s = lookupObfuscatedStringB;
    this.decryptBlocks((o) => this.doPrivate2(o), e, t, r, a ?? this.pkcs1unpad.bind(this), 2);
  }
  sign(e, t, r, a = null) {
    let s = lookupObfuscatedStringB;
    this.encryptBlocks((o) => this.doPrivate2(o), e, t, r, a ?? this.pkcs1pad.bind(this), 1);
  }
  verify(e, t, r, a = null) {
    let s = lookupObfuscatedStringB;
    this.decryptBlocks((o) => this.doPublic(o), e, t, r, a ?? this.pkcs1unpad.bind(this), 1);
  }
  rawpad(e, t, r, a = 0) {
    return e;
  }
  rawunpad(e, t, r = 0) {
    return e.toByteArray();
  }
  toString() {
    return "rsa";
  }
  dump() {
    let e = lookupObfuscatedStringB;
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
  static bigRandom(e, t) {
    let r = lookupObfuscatedStringB;
    if (e < 2) return BigInteger.nbv(1);
    let a = new ByteArray();
    t.nextBytes(a, e >> 3);
    a.position = 0;
    let s = new BigInteger(a, 0, true);
    s.primify(e, 1);
    return s;
  }
  doPublic(e) {
    return e.modPowInt(this.e, this.n);
  }
  doPrivate2(e) {
    let t = lookupObfuscatedStringB;
    let r = {
      yhCYS: __name(function (o, d) {
        return o === d;
      }, "yhCYS"),
      zWQgY: __name(function (o, d) {
        return o < d;
      }, "zWQgY"),
    };
    if (r.yhCYS(this.p.sigNum(), 0) && this.q.sigNum() === 0) return e.modPow(this.d, this.n);
    let a = e.mod(this.p).modPow(this.dmp1, this.p);
    let s = e.mod(this.q).modPow(this.dmq1, this.q);
    for (; r.zWQgY(a.compareTo(s), 0);) a = a.add(this.p);
    return a.subtract(s).multiply(this.coeff).mod(this.p).multiply(this.q).add(s);
  }
  doPrivate(e) {
    let t = lookupObfuscatedStringB;
    let r = {
      yxVTP: __name(function (o, d) {
        return o === d;
      }, "yxVTP"),
      bCvWw: __name(function (o, d) {
        return o < d;
      }, "bCvWw"),
    };
    if (r.yxVTP(this.p.sigNum(), 0) || this.q.sigNum() === 0) return e.modPow(this.d, this.n);
    let a = e.mod(this.p).modPow(this.dmp1, this.p);
    let s = e.mod(this.q).modPow(this.dmq1, this.q);
    for (; r.bCvWw(a.compareTo(s), 0);) a = a.add(this.p);
    return a.subtract(s).multiply(this.coeff).mod(this.p).multiply(this.q).add(s);
  }
  encryptBlocks(e, t, r, a, s, o) {
    let d = lookupObfuscatedStringB;
    let c = {
      RtnqY: __name(function (b, _) {
        return b >= _;
      }, "RtnqY"),
      nAGOo: __name(function (b, _) {
        return b / _;
      }, "nAGOo"),
    };
    if (c.RtnqY(t.position, t.length)) {
      t.position = 0;
    }
    let f = this.getBlockSize();
    let l = t.position + a;
    for (; t.position < l;) {
      let b = new BigInteger(s(t, l, f, o), f, true);
      let _ = e(b);
      for (let u = f - Math.ceil(c.nAGOo(_.bitLength(), 8)); u > 0; u--) r.writeByte(0);
      _.toArray(r);
    }
  }
  decryptBlocks(e, t, r, a, s, o) {
    let d = lookupObfuscatedStringB;
    let c = {
      nKEaz: __name(function (b, _) {
        return b >= _;
      }, "nKEaz"),
      mgGWV: __name(function (b, _) {
        return b + _;
      }, "mgGWV"),
      esgfF: __name(function (b, _) {
        return b < _;
      }, "esgfF"),
      HGflz: __name(function (b, _) {
        return b(_);
      }, "HGflz"),
      hxgqq: __name(function (b, _, u, p) {
        return b(_, u, p);
      }, "hxgqq"),
    };
    if (c.nKEaz(t.position, t.length)) {
      t.position = 0;
    }
    let f = this.getBlockSize();
    let l = c.mgGWV(t.position, a);
    for (; c.esgfF(t.position, l);) {
      let b = new BigInteger(t, f, true);
      let _ = c.HGflz(e, b);
      let u = c.hxgqq(s, _, f, o);
      if (u == null) throw new TLSError("Decrypt error - padding function returned null!", TLSError.decode_error);
      r.writeBytes(u);
    }
  }
  pkcs1pad(e, t, r, a = 2) {
    let s = lookupObfuscatedStringB;
    let o = {
      SzsHl: __name(function (_, u) {
        return _ >= u;
      }, "SzsHl"),
    };
    let d = new Uint8Array(r);
    let c = e.toUint8Array();
    let f = e.position;
    let l = Math.min(t, e.length, f + r - 11);
    e.position = l;
    let b = r;
    for (let _ = l - 1; o.SzsHl(_, f) && b > 11; _--) d[--b] = c[_] ?? 0;
    d[--b] = 0;
    if (a === 2) {
      let _ = new Random();
      for (; b > 2;) {
        let u = 0;
        do u = _.nextByte();
        while (u === 0);
        d[--b] = u;
      }
      _.dispose();
    } else for (; b > 2;) d[--b] = 255;
    d[--b] = a;
    d[--b] = 0;
    return ByteArray.fromBytesCopy(d);
  }
  pkcs1unpad(e, t, r = 2) {
    let a = lookupObfuscatedStringB;
    let s = {
      pXten: __name(function (f, l) {
        return f !== l;
      }, "pXten"),
      TlzAF: __name(function (f, l) {
        return f >= l;
      }, "TlzAF"),
    };
    let o = new ByteArray();
    e.toArray(o);
    let d = o.toUint8Array();
    let c = 0;
    for (; c < d.length && (d[c] ?? 0) === 0;) c++;
    if (d.length - c !== t - 1 || s.pXten(d[c] ?? 0, r)) return null;
    for (c++; (d[c] ?? 0) !== 0;) if ((c++, s.TlzAF(c, d.length))) return null;
    return ByteArray.fromBytesCopy(d.slice(c + 1));
  }
};
