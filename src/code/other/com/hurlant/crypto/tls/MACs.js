var MACs = class MACs {
  static {
    __name(this, "MACs");
  }
  static MD5 = 1;
  static NULL = 0;
  static SHA1 = 2;
  static getHashSize(mac) {
    return [0, 16, 20][mac] ?? 0;
  }
  static getPadSize(mac) {
    return [0, 48, 40][mac] ?? 0;
  }
  static getHMAC(mac) {
    return mac === MACs.NULL ? null : CryptoFactory.getHMAC(["", "md5", "sha1"][mac] ?? "");
  }
  static getMAC(mac) {
    return mac === MACs.NULL ? null : CryptoFactory.getMAC(["", "md5", "sha1"][mac] ?? "");
  }
};
