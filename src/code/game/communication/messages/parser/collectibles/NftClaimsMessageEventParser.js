var NftClaimsMessageEventParser = class {
  static {
    __name(this, "NftClaimsMessageEventParser");
  }
  _nftClaims = [];
  get nftClaims() {
    return this._nftClaims;
  }
  flush() {
    this._nftClaims = [];
    return true;
  }
  parse(e) {
    this._nftClaims = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._nftClaims.push(new NftClaim(e));
    return true;
  }
};
