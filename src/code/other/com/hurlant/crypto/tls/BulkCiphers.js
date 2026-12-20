var TLS_VERSION_1_0 = 769;
var BulkCiphers = class BulkCiphers {
  constructor(type, keyBytes, expandedKeyBytes, effectiveKeyBits, IVSize, blockSize) {
    this.type = type;
    this.keyBytes = keyBytes;
    this.expandedKeyBytes = expandedKeyBytes;
    this.effectiveKeyBits = effectiveKeyBits;
    this.IVSize = IVSize;
    this.blockSize = blockSize;
  }
  static {
    __name(this, "BulkCiphers");
  }
  static AES_128 = 8;
  static AES_256 = 9;
  static BLOCK_CIPHER = 1;
  static DES_CBC = 4;
  static DES3_EDE_CBC = 5;
  static DES40_CBC = 6;
  static IDEA_CBC = 7;
  static NULL = 0;
  static RC2_CBC_40 = 3;
  static RC4_128 = 2;
  static RC4_40 = 1;
  static STREAM_CIPHER = 0;
  static _algos = ["", "rc4", "rc4", "", "des-cbc", "3des-cbc", "des-cbc", "", "aes", "aes"];
  static _props = new Map([
    [BulkCiphers.NULL, new BulkCiphers(BulkCiphers.STREAM_CIPHER, 0, 0, 0, 0, 0)],
    [BulkCiphers.RC4_40, new BulkCiphers(BulkCiphers.STREAM_CIPHER, 5, 16, 40, 0, 0)],
    [BulkCiphers.RC4_128, new BulkCiphers(BulkCiphers.STREAM_CIPHER, 16, 16, 128, 0, 0)],
    [BulkCiphers.RC2_CBC_40, new BulkCiphers(BulkCiphers.BLOCK_CIPHER, 5, 16, 40, 8, 8)],
    [BulkCiphers.DES_CBC, new BulkCiphers(BulkCiphers.BLOCK_CIPHER, 8, 8, 56, 8, 8)],
    [BulkCiphers.DES3_EDE_CBC, new BulkCiphers(BulkCiphers.BLOCK_CIPHER, 24, 24, 168, 8, 8)],
    [BulkCiphers.DES40_CBC, new BulkCiphers(BulkCiphers.BLOCK_CIPHER, 5, 8, 40, 8, 8)],
    [BulkCiphers.IDEA_CBC, new BulkCiphers(BulkCiphers.BLOCK_CIPHER, 16, 16, 128, 8, 8)],
    [BulkCiphers.AES_128, new BulkCiphers(BulkCiphers.BLOCK_CIPHER, 16, 16, 128, 16, 16)],
    [BulkCiphers.AES_256, new BulkCiphers(BulkCiphers.BLOCK_CIPHER, 32, 32, 256, 16, 16)],
  ]);
  static getType(cipher) {
    return BulkCiphers.getProp(cipher).type;
  }
  static getKeyBytes(cipher) {
    return BulkCiphers.getProp(cipher).keyBytes;
  }
  static getExpandedKeyBytes(cipher) {
    return BulkCiphers.getProp(cipher).expandedKeyBytes;
  }
  static getEffectiveKeyBits(cipher) {
    return BulkCiphers.getProp(cipher).effectiveKeyBits;
  }
  static getIVSize(cipher) {
    return BulkCiphers.getProp(cipher).IVSize;
  }
  static getBlockSize(cipher) {
    return BulkCiphers.getProp(cipher).blockSize;
  }
  static getCipher(cipher, key, version) {
    return version === TLS_VERSION_1_0
      ? CryptoFactory.getCipher(BulkCiphers._algos[cipher] ?? "", key, new TLSPad())
      : CryptoFactory.getCipher(BulkCiphers._algos[cipher] ?? "", key, new SSLPad());
  }
  static getProp(cipher) {
    let props = BulkCiphers._props.get(cipher);
    if (props == null) throw new Error(`Unknown bulk cipher ${cipher.toString(16)}`);
    return props;
  }
};
