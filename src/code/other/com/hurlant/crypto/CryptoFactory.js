var CryptoFactory = class CryptoFactory {
  static {
    __name(this, "CryptoFactory");
  }
  static getCipher(name, key, padding = null) {
    let parts = name.split("-");
    switch (parts[0]) {
      case "simple": {
        parts.shift();
        let cipher = CryptoFactory.getCipher(parts.join("-"), key, padding);
        return cipher instanceof IVMode ? new SimpleIVMode(cipher) : cipher;
      }
      case "aes":
      case "aes128":
      case "aes192":
      case "aes256":
        parts.shift();
        if (Number(key.length * 8) === Number(parts[0])) {
          parts.shift();
        }
        return CryptoFactory.getMode(parts[0], new AESKey(key), padding);
      case "bf":
      case "blowfish":
        parts.shift();
        return CryptoFactory.getMode(parts[0], new BlowFishKey(key), padding);
      case "des":
        parts.shift();
        {
          let variant = parts[0] ?? "";
          if (variant !== "ede" && variant !== "ede3") return CryptoFactory.getMode(variant, new DESKey(key), padding);
          if (parts.length === 1) {
            parts.push("ecb");
          }
        }
      case "3des":
      case "des3":
        parts.shift();
        return CryptoFactory.getMode(parts[0], new TripleDESKey(key), padding);
      case "xtea":
        parts.shift();
        return CryptoFactory.getMode(parts[0], new XTeaKey(key), padding);
      case "rc4":
        parts.shift();
        return new ARC4(key);
      default:
        return null;
    }
  }
  static getKeySize(name) {
    let parts = name.split("-");
    switch (parts[0]) {
      case "simple":
        parts.shift();
        return CryptoFactory.getKeySize(parts.join("-"));
      case "aes128":
        return 16;
      case "aes192":
        return 24;
      case "aes256":
        return 32;
      case "aes":
        parts.shift();
        return parseInt(parts[0] ?? "0", 10) / 8;
      case "bf":
      case "blowfish":
        return 16;
      case "des":
        switch ((parts.shift(), parts[0] ?? "")) {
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
        return parseInt(parts[1] ?? "0", 10) > 0 ? parseInt(parts[1] ?? "0", 10) / 8 : 16;
      default:
        return 0;
    }
  }
  static getHash(name) {
    switch (name) {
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
  static getHMAC(name) {
    let parts = name.split("-");
    if (parts[0] === "hmac") {
      parts.shift();
    }
    let bits = parts.length > 1 ? parseInt(parts[1] ?? "0", 10) : 0;
    let hash = CryptoFactory.getHash(parts[0] ?? "");
    return hash != null ? new HMAC(hash, bits) : null;
  }
  static getMAC(name) {
    let parts = name.split("-");
    if (parts[0] === "mac") {
      parts.shift();
    }
    let bits = parts.length > 1 ? parseInt(parts[1] ?? "0", 10) : 0;
    let hash = CryptoFactory.getHash(parts[0] ?? "");
    return hash != null ? new MAC(hash, bits) : null;
  }
  static getPad(name) {
    switch (name) {
      case "null":
        return new NullPad();
      case "pkcs5":
      default:
        return new PKCS5();
    }
  }
  static getRSA(exponent, modulus) {
    return RSAKey.parsePublicKey(modulus, exponent);
  }
  static getMode(name, key, padding = null) {
    switch (name) {
      case "ecb":
        return new ECBMode(key, padding);
      case "cfb":
        return new CFBMode(key, padding);
      case "cfb8":
        return new CFB8Mode(key, padding);
      case "ofb":
        return new OFBMode(key, padding);
      case "ctr":
        return new CTRMode(key, padding);
      case "cbc":
      default:
        return new CBCMode(key, padding);
    }
  }
};
