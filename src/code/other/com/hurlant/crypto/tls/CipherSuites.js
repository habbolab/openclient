var CipherSuites = class CipherSuites {
  constructor(cipher, hash, key) {
    this.cipher = cipher;
    this.hash = hash;
    this.key = key;
  }
  static {
    __name(this, "CipherSuites");
  }
  static TLS_DH_anon_WITH_3DES_EDE_CBC_SHA = 27;
  static TLS_DH_anon_WITH_AES_128_CBC_SHA = 52;
  static TLS_DH_anon_WITH_AES_256_CBC_SHA = 58;
  static TLS_DH_anon_WITH_DES_CBC_SHA = 26;
  static TLS_DH_anon_WITH_RC4_128_MD5 = 24;
  static TLS_DH_DSS_WITH_3DES_EDE_CBC_SHA = 13;
  static TLS_DH_DSS_WITH_AES_128_CBC_SHA = 48;
  static TLS_DH_DSS_WITH_AES_256_CBC_SHA = 54;
  static TLS_DH_DSS_WITH_DES_CBC_SHA = 12;
  static TLS_DH_RSA_WITH_3DES_EDE_CBC_SHA = 16;
  static TLS_DH_RSA_WITH_AES_128_CBC_SHA = 49;
  static TLS_DH_RSA_WITH_AES_256_CBC_SHA = 55;
  static TLS_DH_RSA_WITH_DES_CBC_SHA = 15;
  static TLS_DHE_DSS_WITH_3DES_EDE_CBC_SHA = 19;
  static TLS_DHE_DSS_WITH_AES_128_CBC_SHA = 50;
  static TLS_DHE_DSS_WITH_AES_256_CBC_SHA = 56;
  static TLS_DHE_DSS_WITH_DES_CBC_SHA = 18;
  static TLS_DHE_RSA_WITH_3DES_EDE_CBC_SHA = 22;
  static TLS_DHE_RSA_WITH_AES_128_CBC_SHA = 51;
  static TLS_DHE_RSA_WITH_AES_256_CBC_SHA = 57;
  static TLS_DHE_RSA_WITH_DES_CBC_SHA = 21;
  static TLS_NULL_WITH_NULL_NULL = 0;
  static TLS_RSA_WITH_3DES_EDE_CBC_SHA = 10;
  static TLS_RSA_WITH_AES_128_CBC_SHA = 47;
  static TLS_RSA_WITH_AES_256_CBC_SHA = 53;
  static TLS_RSA_WITH_DES_CBC_SHA = 9;
  static TLS_RSA_WITH_IDEA_CBC_SHA = 7;
  static TLS_RSA_WITH_NULL_MD5 = 1;
  static TLS_RSA_WITH_NULL_SHA = 2;
  static TLS_RSA_WITH_RC4_128_MD5 = 4;
  static TLS_RSA_WITH_RC4_128_SHA = 5;
  static _props = new Map([
    [CipherSuites.TLS_NULL_WITH_NULL_NULL, new CipherSuites(BulkCiphers.NULL, MACs.NULL, KeyExchanges.NULL)],
    [CipherSuites.TLS_RSA_WITH_NULL_MD5, new CipherSuites(BulkCiphers.NULL, MACs.MD5, KeyExchanges.RSA)],
    [CipherSuites.TLS_RSA_WITH_NULL_SHA, new CipherSuites(BulkCiphers.NULL, MACs.SHA1, KeyExchanges.RSA)],
    [CipherSuites.TLS_RSA_WITH_RC4_128_MD5, new CipherSuites(BulkCiphers.RC4_128, MACs.MD5, KeyExchanges.RSA)],
    [CipherSuites.TLS_RSA_WITH_RC4_128_SHA, new CipherSuites(BulkCiphers.RC4_128, MACs.SHA1, KeyExchanges.RSA)],
    [CipherSuites.TLS_RSA_WITH_DES_CBC_SHA, new CipherSuites(BulkCiphers.DES_CBC, MACs.SHA1, KeyExchanges.RSA)],
    [
      CipherSuites.TLS_RSA_WITH_3DES_EDE_CBC_SHA,
      new CipherSuites(BulkCiphers.DES3_EDE_CBC, MACs.SHA1, KeyExchanges.RSA),
    ],
    [CipherSuites.TLS_RSA_WITH_AES_128_CBC_SHA, new CipherSuites(BulkCiphers.AES_128, MACs.SHA1, KeyExchanges.RSA)],
    [CipherSuites.TLS_RSA_WITH_AES_256_CBC_SHA, new CipherSuites(BulkCiphers.AES_256, MACs.SHA1, KeyExchanges.RSA)],
  ]);
  static getBulkCipher(suite) {
    return CipherSuites.getProp(suite).cipher;
  }
  static getMac(suite) {
    return CipherSuites.getProp(suite).hash;
  }
  static getKeyExchange(suite) {
    return CipherSuites.getProp(suite).key;
  }
  static getDefaultSuites() {
    return [
      CipherSuites.TLS_RSA_WITH_AES_256_CBC_SHA,
      CipherSuites.TLS_RSA_WITH_3DES_EDE_CBC_SHA,
      CipherSuites.TLS_RSA_WITH_AES_128_CBC_SHA,
      CipherSuites.TLS_RSA_WITH_RC4_128_SHA,
      CipherSuites.TLS_RSA_WITH_RC4_128_MD5,
      CipherSuites.TLS_RSA_WITH_DES_CBC_SHA,
    ];
  }
  static getProp(suite) {
    let props = CipherSuites._props.get(suite);
    if (props == null) throw new Error(`Unknown cipher ${suite.toString(16)}`);
    return props;
  }
};
