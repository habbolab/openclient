var MACs = class MACs {
  static {
    __name(this, "MACs");
  }
  static MD5 = 1;
  static NULL = 0;
  static SHA1 = 2;
  static getHashSize(e) {
    return [0, 16, 20][e] ?? 0;
  }
  static getPadSize(e) {
    return [0, 48, 40][e] ?? 0;
  }
  static getHMAC(e) {
    return e === MACs.NULL ? null : CryptoFactory.getHMAC(["", "md5", "sha1"][e] ?? "");
  }
  static getMAC(e) {
    return e === MACs.NULL ? null : CryptoFactory.getMAC(["", "md5", "sha1"][e] ?? "");
  }
};
