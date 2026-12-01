var DiffieHellman = class DiffieHellman {
  static {
    __name(this, "DiffieHellman");
  }
  constructor(e, t) {
    var r = decodeDiffieHellmanString;
    this._prime = e;
    this._generator = t;
  }
  static MIN_SERVER_PUBLIC_KEY = BigInteger.nbv(2);
  static MIN_SHARED_KEY = BigInteger.nbv(2);
  _privateKey = null;
  _publicKey = null;
  _serverPublicKey = null;
  _sharedKey = null;
  init(e, t = 16) {
    var r = decodeDiffieHellmanString;
    this._privateKey = new BigInteger();
    this._privateKey.fromRadix(e, t);
    this._publicKey = this._generator.modPow(this._privateKey, this._prime);
    return true;
  }
  generateSharedKey(e, t = 16) {
    var r = decodeDiffieHellmanString;
    this._serverPublicKey = new BigInteger();
    this._serverPublicKey.fromRadix(e, t);
    this._sharedKey = this._serverPublicKey.modPow(this._privateKey, this._prime);
    return this.getSharedKey(t);
  }
  getPublicKey(e = 16) {
    var t = decodeDiffieHellmanString;
    return this._publicKey?.toRadix(e) ?? "";
  }
  getSharedKey(e = 16) {
    var t = decodeDiffieHellmanString;
    return this._sharedKey?.toRadix(e) ?? "";
  }
  isSharedKeyValid() {
    var e = decodeDiffieHellmanString;
    var t = {
      cjuCH: __name(function (r, a) {
        return r >= a;
      }, "cjuCH"),
    };
    return (
      this._serverPublicKey != null && t.cjuCH(this._serverPublicKey.compareTo(DiffieHellman.MIN_SERVER_PUBLIC_KEY), 0)
    );
  }
  isComputedSharedKeyValid() {
    var e = decodeDiffieHellmanString;
    return this._sharedKey != null && this._sharedKey.compareTo(DiffieHellman.MIN_SHARED_KEY) >= 0;
  }
};
