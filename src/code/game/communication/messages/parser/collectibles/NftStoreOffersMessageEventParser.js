var NftStoreOffersMessageEventParser = class {
  static {
    __name(this, "NftStoreOffersMessageEventParser");
  }
  _nftStoreOffers = [];
  get nftStoreOffers() {
    return this._nftStoreOffers;
  }
  flush() {
    this._nftStoreOffers = [];
    return true;
  }
  parse(e) {
    this._nftStoreOffers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._nftStoreOffers.push(new NftStoreOffer(e));
    return true;
  }
};
