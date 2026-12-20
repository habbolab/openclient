var CryptoFactory = class CryptoFactory {
  static {
    __name(this, "CryptoFactory");
  }
  static getCipher(e, t, r = null) {
    let a = e.split("-");
    switch (a[0]) {
      case "simple": {
        a.shift();
        let cipher = CryptoFactory.getCipher(a.join("-"), t, r);
        return cipher instanceof IVMode ? new SimpleIVMode(cipher) : cipher;
      }
      case "aes":
      case "aes128":
      case "aes192":
      case "aes256":
        a.shift();
        if (Number(t.length * 8) === Number(a[0])) {
          a.shift();
        }
        return CryptoFactory.getMode(a[0], new AESKey(t), r);
      case "bf":
      case "blowfish":
        a.shift();
        return CryptoFactory.getMode(a[0], new BlowFishKey(t), r);
      case "des":
        a.shift();
        {
          let s = a[0] ?? "";
          if (s !== "ede" && s !== "ede3") return CryptoFactory.getMode(s, new DESKey(t), r);
          if (a.length === 1) {
            a.push("ecb");
          }
        }
      case "3des":
      case "des3":
        a.shift();
        return CryptoFactory.getMode(a[0], new TripleDESKey(t), r);
      case "xtea":
        a.shift();
        return CryptoFactory.getMode(a[0], new XTeaKey(t), r);
      case "rc4":
        a.shift();
        return new ARC4(t);
      default:
        return null;
    }
  }
  static getKeySize(e) {
    let t = e.split("-");
    switch (t[0]) {
      case "simple":
        t.shift();
        return CryptoFactory.getKeySize(t.join("-"));
      case "aes128":
        return 16;
      case "aes192":
        return 24;
      case "aes256":
        return 32;
      case "aes":
        t.shift();
        return parseInt(t[0] ?? "0", 10) / 8;
      case "bf":
      case "blowfish":
        return 16;
      case "des":
        switch ((t.shift(), t[0] ?? "")) {
          case "ede":
            return 16;
          case "ede3":
            return 24;
          default:
            return 8;
        }
      case "3des":
      case "des3":
        return 24;
      case "xtea":
        return 8;
      case "rc4":
        return parseInt(t[1] ?? "0", 10) > 0 ? parseInt(t[1] ?? "0", 10) / 8 : 16;
      default:
        return 0;
    }
  }
  static getHash(e) {
    switch (e) {
      case "md2":
        return new MD2();
      case "md5":
        return new MD5();
      case "sha":
      case "sha1":
        return new SHA1();
      case "sha224":
        return new SHA224();
      case "sha256":
        return new SHA256();
      default:
        return null;
    }
  }
  static getHMAC(e) {
    let t = e.split("-");
    if (t[0] === "hmac") {
      t.shift();
    }
    let r = t.length > 1 ? parseInt(t[1] ?? "0", 10) : 0;
    let hash = CryptoFactory.getHash(t[0] ?? "");
    return hash != null ? new HMAC(hash, r) : null;
  }
  static getMAC(e) {
    let t = e.split("-");
    if (t[0] === "mac") {
      t.shift();
    }
    let r = t.length > 1 ? parseInt(t[1] ?? "0", 10) : 0;
    let hash = CryptoFactory.getHash(t[0] ?? "");
    return hash != null ? new MAC(hash, r) : null;
  }
  static getPad(e) {
    switch (e) {
      case "null":
        return new NullPad();
      case "pkcs5":
      default:
        return new PKCS5();
    }
  }
  static getRSA(e, t) {
    return RSAKey.parsePublicKey(t, e);
  }
  static getMode(e, t, r = null) {
    switch (e) {
      case "ecb":
        return new ECBMode(t, r);
      case "cfb":
        return new CFBMode(t, r);
      case "cfb8":
        return new CFB8Mode(t, r);
      case "ofb":
        return new OFBMode(t, r);
      case "ctr":
        return new CTRMode(t, r);
      case "cbc":
      default:
        return new CBCMode(t, r);
    }
  }
};
