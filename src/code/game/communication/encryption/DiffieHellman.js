var DiffieHellman = class DiffieHellman {
  static {
    __name(this, "DiffieHellman");
  }
  constructor(prime, generator) {
    var r = __xc;
    this._prime = prime;
    this._generator = generator;
  }
  static MIN_SERVER_PUBLIC_KEY = BigInteger.nbv(2);
  static MIN_SHARED_KEY = BigInteger.nbv(2);
  _privateKey = null;
  _publicKey = null;
  _serverPublicKey = null;
  _sharedKey = null;
  init(privateKeyText, radix = 16) {
    var r = __xc;
    this._privateKey = new BigInteger();
    this._privateKey.fromRadix(privateKeyText, radix);
    this._publicKey = this._generator.modPow(this._privateKey, this._prime);
    return true;
  }
  generateSharedKey(serverPublicKeyText, radix = 16) {
    var r = __xc;
    this._serverPublicKey = new BigInteger();
    this._serverPublicKey.fromRadix(serverPublicKeyText, radix);
    this._sharedKey = this._serverPublicKey.modPow(this._privateKey, this._prime);
    return this.getSharedKey(radix);
  }
  getPublicKey(radix = 16) {
    var t = __xc;
    return this._publicKey?.toRadix(radix) ?? "";
  }
  getSharedKey(radix = 16) {
    var t = __xc;
    return this._sharedKey?.toRadix(radix) ?? "";
  }
  isSharedKeyValid() {
    var e = __xc;
    var helpers = {
      PIwTr: __name(function (left, right) {
        return left >= right;
      }, "PIwTr"),
    };
    return (
      this._serverPublicKey != null &&
      helpers.PIwTr(this._serverPublicKey.compareTo(DiffieHellman.MIN_SERVER_PUBLIC_KEY), 0)
    );
  }
  isComputedSharedKeyValid() {
    var e = __xc;
    return this._sharedKey != null && this._sharedKey.compareTo(DiffieHellman.MIN_SHARED_KEY) >= 0;
  }
};
