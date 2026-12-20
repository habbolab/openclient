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
  parse(wrapper) {
    this._nftClaims = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._nftClaims.push(new NftClaim(wrapper));
    return true;
  }
};
