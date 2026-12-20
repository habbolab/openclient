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
  parse(wrapper) {
    this._nftStoreOffers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._nftStoreOffers.push(new NftStoreOffer(wrapper));
    return true;
  }
};
