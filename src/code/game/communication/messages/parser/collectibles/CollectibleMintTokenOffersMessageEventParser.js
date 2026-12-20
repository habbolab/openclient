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
  parse(wrapper) {
    this._tokenOffers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tokenOffers.push(new MintTokenOffer(wrapper));
    return true;
  }
};
