var CollectibleMintTokenOffersMessageEventParser = class {
  static {
    __name(this, "CollectibleMintTokenOffersMessageEventParser");
  }
  _tokenOffers = null;
  get tokenOffers() {
    return this._tokenOffers;
  }
  flush() {
    this._tokenOffers = null;
    return true;
  }
  parse(e) {
    this._tokenOffers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._tokenOffers.push(new MintTokenOffer(e));
    return true;
  }
};
