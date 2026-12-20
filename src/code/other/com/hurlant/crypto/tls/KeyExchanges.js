var KeyExchanges = class KeyExchanges {
  static {
    __name(this, "KeyExchanges");
  }
  static DH_anon = 6;
  static DH_DSS = 2;
  static DH_RSA = 3;
  static DHE_DSS = 4;
  static DHE_RSA = 5;
  static NULL = 0;
  static RSA = 1;
  static useRSA(keyExchange) {
    return keyExchange === KeyExchanges.RSA;
  }
};
